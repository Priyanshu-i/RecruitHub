'use client'

import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, XAxis, YAxis } from 'recharts'
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart'
import { APPLICATION_STATUS_META } from '@/lib/constants'
import { cn } from '@/lib/utils'
import type { ApplicationStatus } from '@/lib/db/schema'

const SHORT_BRANCH: Record<string, string> = {
  'Computer Science and Engineering': 'CSE',
  'Information Technology': 'IT',
  'Electronics and Communication': 'ECE',
  'Electrical Engineering': 'EEE',
  'Mechanical Engineering': 'ME',
  'Civil Engineering': 'CE',
}

const branchConfig = {
  totalStudents: { label: 'Total students', color: 'var(--chart-4)' },
  placedStudents: { label: 'Placed', color: 'var(--chart-2)' },
} satisfies ChartConfig

export function BranchPlacementChart({
  data,
}: {
  data: { branch: string; totalStudents: number; placedStudents: number }[]
}) {
  const chartData = data.map((row) => ({
    ...row,
    label: SHORT_BRANCH[row.branch] ?? row.branch.split(' ')[0],
  }))

  return (
    <ChartContainer config={branchConfig} className="aspect-auto h-64 w-full">
      <BarChart data={chartData} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} />
        <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={28} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <ChartLegend content={<ChartLegendContent />} />
        <Bar dataKey="totalStudents" fill="var(--color-totalStudents)" radius={[6, 6, 0, 0]} />
        <Bar dataKey="placedStudents" fill="var(--color-placedStudents)" radius={[6, 6, 0, 0]} />
      </BarChart>
    </ChartContainer>
  )
}

const PIPELINE_COLORS: Record<ApplicationStatus, string> = {
  APPLIED: 'var(--chart-5)',
  SHORTLISTED: 'var(--chart-3)',
  INTERVIEW: 'var(--chart-1)',
  OFFERED: 'var(--chart-2)',
  REJECTED: 'var(--destructive)',
}

export function PipelineChart({
  data,
}: {
  data: { status: ApplicationStatus; count: number }[]
}) {
  const total = data.reduce((sum, row) => sum + row.count, 0)

  const chartData = data.map((row) => ({
    status: row.status,
    label: APPLICATION_STATUS_META[row.status].label,
    value: row.count,
    fill: PIPELINE_COLORS[row.status],
  }))

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center">
      <div className="relative size-44 shrink-0">
        <ChartContainer config={{}} className="aspect-square size-44">
          <PieChart>
            <Pie
              data={chartData}
              dataKey="value"
              nameKey="label"
              innerRadius={58}
              outerRadius={84}
              paddingAngle={2}
              strokeWidth={0}
            >
              {chartData.map((row) => (
                <Cell key={row.status} fill={row.fill} />
              ))}
            </Pie>
          </PieChart>
        </ChartContainer>
        <div
          className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center"
          aria-hidden="true"
        >
          <span className="font-heading text-2xl leading-none font-medium tabular-nums">{total}</span>
          <span className="text-xs text-muted-foreground">total</span>
        </div>
      </div>

      <ul className="flex w-full flex-1 flex-col gap-2.5">
        {chartData.map((row) => (
          <li key={row.status} className="flex items-center gap-2.5 text-sm">
            <span
              className={cn('size-2.5 shrink-0 rounded-full')}
              style={{ backgroundColor: row.fill }}
              aria-hidden="true"
            />
            <span className="flex-1 text-foreground/80">{row.label}</span>
            <span className="font-medium tabular-nums">{row.value}</span>
            <span className="w-10 text-right text-xs text-muted-foreground tabular-nums">
              {total ? Math.round((row.value / total) * 100) : 0}%
            </span>
          </li>
        ))}
      </ul>
      <span className="sr-only">Application pipeline distribution</span>
    </div>
  )
}
