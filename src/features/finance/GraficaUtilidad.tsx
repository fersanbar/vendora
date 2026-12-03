
import {
  Bar,
  BarChart,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import { formatMXN } from '@/lib/money'

export function GraficaUtilidad({
  datos,
}: {
  datos: { mes: string; utilidad: number }[]
}) {
  return (
    <div className="w-full">
      {datos.length === 0 ? (
        <div className="flex h-48 items-center justify-center rounded-2xl border border-white/[0.08] bg-[#171923]">
          <div className="flex flex-col items-center gap-2">
            <div className="flex size-10 items-center justify-center rounded-xl bg-violet-500/10">
              <span className="text-lg text-violet-400">∅</span>
            </div>
            <p className="text-sm text-slate-400">
              Aún no hay datos para mostrar.
            </p>
          </div>
        </div>
      ) : (
        <>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={datos}
                margin={{ top: 12, right: 8, left: 8, bottom: 0 }}
              >
                <XAxis
                  dataKey="mes"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 11, fill: '#94a3b8' }}
                  tickMargin={12}
                  minTickGap={12}
                />

                <YAxis hide domain={['auto', 'auto']} />

                <ReferenceLine
                  y={0}
                  stroke="rgba(148,163,184,0.35)"
                  strokeDasharray="4 4"
                />

                <Tooltip
                  cursor={{ fill: 'rgba(167,139,250,0.06)' }}
                  formatter={(valor) => [
                    formatMXN(Number(valor)),
                    'Utilidad neta',
                  ]}
                  contentStyle={{
                    backgroundColor: '#202432',
                    border: '1px solid rgba(255,255,255,0.10)',
                    borderRadius: '12px',
                    boxShadow: '0 12px 30px rgba(0,0,0,0.3)',
                    padding: '10px 14px',
                    fontSize: '12px',
                  }}
                  labelStyle={{
                    color: '#94a3b8',
                    fontWeight: 600,
                    marginBottom: 4,
                  }}
                  itemStyle={{
                    color: '#c4b5fd',
                    fontWeight: 700,
                  }}
                />

                <Bar
                  dataKey="utilidad"
                  name="Utilidad neta"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={42}
                  minPointSize={3}
                >
                  {datos.map((d, index) => (
                    <Cell
                      key={`${d.mes}-${index}`}
                      fill={d.utilidad < 0 ? '#fb7185' : '#a78bfa'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-t border-white/[0.06] pt-3">
            <div className="flex items-center gap-2">
              <span className="size-2 rounded-full bg-violet-400" />
              <span className="text-xs font-medium text-slate-400">
                Utilidad positiva
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="size-2 rounded-full bg-rose-400" />
              <span className="text-xs font-medium text-slate-400">
                Pérdida
              </span>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
