
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer
} from 'recharts'

import { ChartColumn } from 'lucide-react'

import type {
    MouvementJournalier
} from '../../types/dashboard.types'

import './MouvementsChart.css'


// ==================================================
// PROPRIETES DU COMPOSANT
// ==================================================

interface MouvementsChartProps {
    mouvements: MouvementJournalier[]
}


// ==================================================
// COMPOSANT GRAPHIQUE
// ==================================================

const MouvementsChart = ({
    mouvements
}: MouvementsChartProps) => {

    const donnees = mouvements.map((mouvement) => ({

        ...mouvement,

        jour: new Date(
            `${mouvement.date}T00:00:00`
        ).toLocaleDateString('fr-FR', {
            day: '2-digit',
            month: '2-digit'
        })

    }))

    const aucunMouvement = mouvements.every(
        (mouvement) =>
            mouvement.entrees === 0 &&
            mouvement.sorties === 0 &&
            mouvement.transferts === 0
    )

    return (

        <section className="mouvements-chart">

            <header className="mouvements-chart-header">

                <ChartColumn size={23} />

                <div>

                    <h2>Évolution des mouvements</h2>

                    <p>
                        Quantités déplacées durant les
                        sept derniers jours
                    </p>

                </div>

            </header>

            {aucunMouvement && (

                <p className="mouvements-chart-information">
                    Aucun mouvement enregistré sur cette période.
                </p>

            )}

            {donnees.length > 0 && (

                <div className="mouvements-chart-container">

                    <ResponsiveContainer
                        width="100%"
                        height="100%"
                    >

                        <BarChart
                            data={donnees}
                            margin={{
                                top: 15,
                                right: 15,
                                left: 0,
                                bottom: 10
                            }}
                        >

                            <CartesianGrid
                                strokeDasharray="3 3"
                                vertical={false}
                                stroke="#e2e8f0"
                            />

                            <XAxis
                                dataKey="jour"
                                tick={{
                                    fontSize: 12,
                                    fill: '#64748b'
                                }}
                                axisLine={false}
                                tickLine={false}
                            />

                            <YAxis
                                allowDecimals={false}
                                tick={{
                                    fontSize: 12,
                                    fill: '#64748b'
                                }}
                                axisLine={false}
                                tickLine={false}
                            />

                            <Tooltip
                                contentStyle={{
                                    backgroundColor: '#ffffff',
                                    border: '1px solid #e2e8f0',
                                    borderRadius: '8px'
                                }}
                                cursor={{
                                    fill: '#f1f5f9'
                                }}
                            />

                            <Legend
                                wrapperStyle={{
                                    paddingTop: '15px',
                                    fontSize: '13px'
                                }}
                            />

                            <Bar
                                dataKey="entrees"
                                name="Entrées"
                                fill="#16a34a"
                                radius={[4, 4, 0, 0]}
                                maxBarSize={35}
                                isAnimationActive={false}
                            />

                            <Bar
                                dataKey="sorties"
                                name="Sorties"
                                fill="#dc2626"
                                radius={[4, 4, 0, 0]}
                                maxBarSize={35}
                                isAnimationActive={false}
                            />

                            <Bar
                                dataKey="transferts"
                                name="Transferts"
                                fill="#2563eb"
                                radius={[4, 4, 0, 0]}
                                maxBarSize={35}
                                isAnimationActive={false}
                            />

                        </BarChart>

                    </ResponsiveContainer>

                </div>

            )}

        </section>
    )
}

export default MouvementsChart
