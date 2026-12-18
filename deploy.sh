
#!/bin/bash

# ============================================================
# BLOC 01 : INITIALISATION BASH
# ============================================================

set -euo pipefail

umask 077

export PATH="/usr/local/bin:/usr/bin:/bin"

# ============================================================
# BLOC 02 : DECLARATION DES VARIABLES
# ============================================================

readonly APP_DIR="/opt/gestionstock"
readonly COMPOSE_FILE="${APP_DIR}/compose.prod.yaml"
readonly ENV_FILE="${APP_DIR}/.env.prod"
readonly STATE_FILE="${APP_DIR}/.deploy-state"

readonly AWS_REGION="eu-north-1"

readonly MYSQL_SERVICE="mysql"
readonly BACKEND_SERVICE="backend"
readonly FRONTEND_SERVICE="frontend"

readonly BACKEND_REPOSITORY="gestionstock-backend"
readonly FRONTEND_REPOSITORY="gestionstock-frontend"

readonly LOCK_FILE="/run/gestionstock-deploy.lock"

readonly NEW_IMAGE_TAG="${1:-}"
readonly HEALTH_TIMEOUT=180

PREVIOUS_IMAGE_TAG=""
ECR_REGISTRY=""
FRONTEND_PORT=""
TEMP_ENV_FILE=""
TEMP_STATE_FILE=""

# ============================================================
# BLOC 03 : JOURNALISATION
# ============================================================

log_info() {
    printf '[%s] [INFO] %s\n' \
        "$(date '+%Y-%m-%d %H:%M:%S')" "$1"
}

log_error() {
    printf '[%s] [ERROR] %s\n' \
        "$(date '+%Y-%m-%d %H:%M:%S')" "$1" >&2
}

fail() {
    log_error "$1"
    exit 1
}

# ============================================================
# BLOC 04 : VALIDATION DU TAG
# ============================================================

validate_tag() {
    local tag="$1"

    [[ "$tag" =~ ^[a-f0-9]{40}-[0-9]+-[0-9]+$ ]] &&
        [[ "${#tag}" -le 128 ]]
}

validate_arguments() {
    [[ "$#" -eq 1 ]] ||
        fail "Un seul argument ImageTag est obligatoire."

    validate_tag "$NEW_IMAGE_TAG" ||
        fail "Format du nouveau tag invalide."

    log_info "Tag valide."
}

# ============================================================
# BLOC 05 : VERIFICATION DES PREREQUIS
# ============================================================

check_permissions() {
    local path="$1"
    local expected_mode="$2"
    local actual_permissions

    [[ ! -L "$path" ]] ||
        fail "Lien symbolique interdit : ${path}"

    actual_permissions="$(
        stat -c '%u:%g:%a' "$path"
    )" || fail "Impossible de verifier : ${path}"

    [[ "$actual_permissions" == "0:0:${expected_mode}" ]] ||
        fail "Proprietaire ou permissions invalides : ${path}"
}

check_prerequisites() {
    local cmd

    for cmd in aws docker curl flock awk date sleep \
        mktemp mv rm stat env; do

        command -v "$cmd" >/dev/null 2>&1 ||
            fail "Commande manquante : ${cmd}"
    done

    [[ -d "$APP_DIR" ]] ||
        fail "Repertoire applicatif introuvable."

    [[ -f "$COMPOSE_FILE" ]] ||
        fail "Fichier Compose introuvable."

    [[ -f "$ENV_FILE" ]] ||
        fail "Fichier environnement introuvable."

    [[ -f "${APP_DIR}/deploy.sh" ]] ||
        fail "Script de deploiement introuvable."

    check_permissions "$APP_DIR" 750
    check_permissions "${APP_DIR}/deploy.sh" 750
    check_permissions "$COMPOSE_FILE" 640
    check_permissions "$ENV_FILE" 600

    docker compose version >/dev/null 2>&1 ||
        fail "Docker Compose indisponible."

    log_info "Prerequis verifies."
}

# ============================================================
# BLOC 06 : VERROUILLAGE
# ============================================================

acquire_lock() {
    exec 9>"$LOCK_FILE"

    flock -n 9 ||
        fail "Un autre deploiement est en cours."

    log_info "Verrou obtenu."
}

check_pending_deployment() {
    if [[ -e "$STATE_FILE" || -L "$STATE_FILE" ]]; then
        fail "Deploiement precedent non finalise. Diagnostic requis."
    fi
}

# ============================================================
# BLOC 07 : LECTURE DE LA CONFIGURATION
# ============================================================

read_env_value() {
    local key="$1"

    awk -v key="$key" '
        index($0, key "=") == 1 {
            count++
            value = substr($0, length(key) + 2)
        }

        END {
            if (count != 1 || value == "") {
                exit 1
            }

            print value
        }
    ' "$ENV_FILE"
}

read_configuration() {
    PREVIOUS_IMAGE_TAG="$(read_env_value IMAGE_TAG)" ||
        fail "Impossible de lire le tag precedent."

    ECR_REGISTRY="$(read_env_value ECR_REGISTRY)" ||
        fail "Registre ECR introuvable."

    FRONTEND_PORT="$(read_env_value FRONTEND_PORT)" ||
        fail "Port frontend introuvable."

    validate_tag "$PREVIOUS_IMAGE_TAG" ||
        fail "Tag precedent invalide."

    [[ "$ECR_REGISTRY" =~ ^[0-9]{12}\.dkr\.ecr\.eu-north-1\.amazonaws\.com$ ]] ||
        fail "Format du registre ECR invalide."

    [[ "$FRONTEND_PORT" =~ ^[1-9][0-9]{0,4}$ ]] ||
        fail "Format du port frontend invalide."

    (( FRONTEND_PORT <= 65535 )) ||
        fail "Port frontend invalide."

    log_info "Ancien tag : ${PREVIOUS_IMAGE_TAG}"
    log_info "Nouveau tag : ${NEW_IMAGE_TAG}"
}

# ============================================================
# BLOC 08 : FONCTION DOCKER COMPOSE
# ============================================================

compose() {
    local tag="$1"
    shift

    env -i \
        PATH="$PATH" \
        HOME="$HOME" \
        IMAGE_TAG="$tag" \
        ECR_REGISTRY="$ECR_REGISTRY" \
        docker compose \
        --project-directory "$APP_DIR" \
        --env-file "$ENV_FILE" \
        -f "$COMPOSE_FILE" \
        "$@"
}

# ============================================================
# BLOC 09 : AUTHENTIFICATION AMAZON ECR
# ============================================================

authenticate_ecr() {
    local account_id
    local expected_registry

    account_id="$(
        aws sts get-caller-identity \
            --region "$AWS_REGION" \
            --query Account \
            --output text
    )" || return 1

    [[ "$account_id" =~ ^[0-9]{12}$ ]] ||
        return 1

    expected_registry="${account_id}.dkr.ecr.${AWS_REGION}.amazonaws.com"

    [[ "$ECR_REGISTRY" == "$expected_registry" ]] ||
        return 1

    log_info "Registre ECR verifie."

    aws ecr get-login-password \
        --region "$AWS_REGION" |
        docker login \
            --username AWS \
            --password-stdin "$ECR_REGISTRY" ||
        return 1

    log_info "Authentification ECR reussie."
}

# ============================================================
# BLOC 10 : TELECHARGEMENT DES IMAGES
# ============================================================

check_images() {
    local tag="$1"

    docker image inspect \
        "${ECR_REGISTRY}/${BACKEND_REPOSITORY}:${tag}" \
        >/dev/null 2>&1 || return 1

    docker image inspect \
        "${ECR_REGISTRY}/${FRONTEND_REPOSITORY}:${tag}" \
        >/dev/null 2>&1 || return 1
}

pull_images() {
    local tag="$1"

    log_info "Telechargement des images : ${tag}"

    compose "$tag" pull \
        "$BACKEND_SERVICE" \
        "$FRONTEND_SERVICE" ||
        return 1

    check_images "$tag" || return 1

    log_info "Images disponibles localement."
}

# ============================================================
# BLOC 11 : DEPLOIEMENT APPLICATIF
# ============================================================

deploy_application() {
    local tag="$1"

    log_info "Deploiement de la version : ${tag}"

    check_mysql "$tag" || return 1

    compose "$tag" up \
        -d \
        --no-deps \
        --pull never \
        --force-recreate \
        --wait \
        --wait-timeout "$HEALTH_TIMEOUT" \
        "$BACKEND_SERVICE" ||
        return 1

    compose "$tag" up \
        -d \
        --no-deps \
        --pull never \
        --force-recreate \
        --wait \
        --wait-timeout "$HEALTH_TIMEOUT" \
        "$FRONTEND_SERVICE" ||
        return 1
}

# ============================================================
# BLOC 12 : VERIFICATION DE L'APPLICATION
# ============================================================

check_mysql() {
    local tag="$1"
    local container_id
    local health_status

    container_id="$(compose "$tag" ps -q "$MYSQL_SERVICE")" ||
        return 1

    [[ -n "$container_id" ]] || return 1

    health_status="$(
        docker inspect \
            --format '{{.State.Health.Status}}' \
            "$container_id"
    )" || return 1

    [[ "$health_status" == "healthy" ]]
}

check_running_image() {
    local tag="$1"
    local service="$2"
    local repository="$3"

    local container_id
    local expected_image_id
    local running_image_id
    local running_status

    container_id="$(compose "$tag" ps -q "$service")" ||
        return 1

    [[ -n "$container_id" ]] || return 1

    expected_image_id="$(
        docker image inspect \
            --format '{{.Id}}' \
            "${ECR_REGISTRY}/${repository}:${tag}"
    )" || return 1

    running_image_id="$(
        docker inspect \
            --format '{{.Image}}' \
            "$container_id"
    )" || return 1

    running_status="$(
        docker inspect \
            --format '{{.State.Running}}' \
            "$container_id"
    )" || return 1

    [[ "$running_status" == "true" ]] &&
        [[ "$running_image_id" == "$expected_image_id" ]]
}

check_running_version() {
    local tag="$1"

    check_running_image "$tag" \
        "$BACKEND_SERVICE" "$BACKEND_REPOSITORY" &&
        check_running_image "$tag" \
            "$FRONTEND_SERVICE" "$FRONTEND_REPOSITORY"
}

check_reverse_proxy() {
    local http_status

    http_status="$(
        curl -sS \
            --max-time 5 \
            --output /dev/null \
            --write-out '%{http_code}' \
            "http://127.0.0.1:${FRONTEND_PORT}/api/produits"
    )" || return 1

    [[ "$http_status" == "401" ]]
}

check_application() {
    local tag="$1"
    local deadline=$((SECONDS + HEALTH_TIMEOUT))

    log_info "Verification de l'application."

    while (( SECONDS < deadline )); do

        if check_mysql "$tag" &&
            check_running_version "$tag" &&
            compose "$tag" exec -T "$BACKEND_SERVICE" \
                curl -fsS --max-time 5 \
                http://localhost:8080/actuator/health \
                >/dev/null 2>&1 &&
            curl -fsS --max-time 5 \
                "http://127.0.0.1:${FRONTEND_PORT}/" \
                >/dev/null 2>&1 &&
            check_reverse_proxy; then

            log_info "MySQL operationnel."
            log_info "Images Docker conformes."
            log_info "Backend accessible."
            log_info "Frontend accessible."
            log_info "Reverse proxy fonctionnel."

            return 0
        fi

        sleep 5
    done

    log_error "Echec des verifications applicatives."

    return 1
}

# ============================================================
# BLOC 13 : ETAT, ENREGISTREMENT DU TAG ET ROLLBACK
# ============================================================

cleanup() {
    if [[ -n "$TEMP_ENV_FILE" ]]; then
        rm -f -- "$TEMP_ENV_FILE"
    fi

    if [[ -n "$TEMP_STATE_FILE" ]]; then
        rm -f -- "$TEMP_STATE_FILE"
    fi
}

trap cleanup EXIT

trap 'fail "Deploiement interrompu."' INT TERM

create_deployment_state() {
    TEMP_STATE_FILE="$(
        mktemp "${APP_DIR}/.deploy-state.XXXXXX"
    )" || return 1

    printf 'PREVIOUS_IMAGE_TAG=%s\nNEW_IMAGE_TAG=%s\n' \
        "$PREVIOUS_IMAGE_TAG" \
        "$NEW_IMAGE_TAG" \
        > "$TEMP_STATE_FILE" ||
        return 1

    mv -- "$TEMP_STATE_FILE" "$STATE_FILE" ||
        return 1

    TEMP_STATE_FILE=""

    log_info "Etat du deploiement enregistre."
}

clear_deployment_state() {
    rm -f -- "$STATE_FILE" || return 1

    log_info "Etat du deploiement finalise."
}

save_image_tag() {
    local tag="$1"

    TEMP_ENV_FILE="$(
        mktemp "${APP_DIR}/.env.prod.XXXXXX"
    )" || return 1

    awk -v tag="$tag" '
        /^IMAGE_TAG=/ {
            print "IMAGE_TAG=" tag
            count++
            next
        }

        {
            print
        }

        END {
            if (count != 1) {
                exit 1
            }
        }
    ' "$ENV_FILE" > "$TEMP_ENV_FILE" ||
        return 1

    mv -- "$TEMP_ENV_FILE" "$ENV_FILE" ||
        return 1

    TEMP_ENV_FILE=""

    log_info "Tag enregistre : ${tag}"
}

rollback() {
    log_error "Demarrage du rollback."

    if deploy_application "$PREVIOUS_IMAGE_TAG" &&
        check_application "$PREVIOUS_IMAGE_TAG" &&
        save_image_tag "$PREVIOUS_IMAGE_TAG" &&
        clear_deployment_state; then

        log_info "Rollback applicatif reussi."

        return 0
    fi

    log_error "Echec du rollback."

    return 1
}

# ============================================================
# BLOC 14 : ORCHESTRATION PRINCIPALE
# ============================================================

main() {
    log_info "Debut du deploiement GestionStock."

    validate_arguments "$@"

    check_prerequisites

    acquire_lock

    check_pending_deployment

    read_configuration

    compose "$NEW_IMAGE_TAG" config --quiet ||
        fail "Configuration Compose invalide."

    # Verifier la coherence de la version actuelle.

    check_running_version "$PREVIOUS_IMAGE_TAG" ||
        fail "Version actuelle incoherente. Diagnostic requis."

    check_mysql "$PREVIOUS_IMAGE_TAG" ||
        fail "MySQL indisponible."

    # Eviter un redeploiement inutile.

    if [[ "$NEW_IMAGE_TAG" == "$PREVIOUS_IMAGE_TAG" ]]; then

        check_application "$PREVIOUS_IMAGE_TAG" ||
            fail "Version actuelle non operationnelle."

        log_info "Cette version est deja deployee."

        return 0
    fi

    # Authentification Amazon ECR.

    authenticate_ecr ||
        fail "Echec de l'authentification ECR."

    # Verifier les images necessaires au rollback.

    if ! check_images "$PREVIOUS_IMAGE_TAG"; then

        pull_images "$PREVIOUS_IMAGE_TAG" ||
            fail "Images de rollback indisponibles."
    fi

    # Telecharger les nouvelles images.

    pull_images "$NEW_IMAGE_TAG" ||
        fail "Echec du telechargement des images."

    # Enregistrer le debut du deploiement.

    create_deployment_state ||
        fail "Impossible d'enregistrer l'etat du deploiement."

    # Deployer et verifier la nouvelle version.

    if deploy_application "$NEW_IMAGE_TAG" &&
        check_application "$NEW_IMAGE_TAG" &&
        save_image_tag "$NEW_IMAGE_TAG"; then

        clear_deployment_state ||
            fail "Version enregistree mais etat non finalise."

        log_info "Deploiement termine avec succes."

        return 0
    fi

    # Restaurer la version precedente en cas d'echec.

    if rollback; then

        fail "Deploiement echoue. Ancienne version restauree."

    else

        fail "Deploiement et rollback echoues. Diagnostic requis."

    fi
}

main "$@"
