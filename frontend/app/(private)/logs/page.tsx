"use client"

import { useEffect, useState } from "react"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { AlertCircle } from "lucide-react"
import type { TransactionLog } from "@/lib/zod-schemas"

interface LogsData {
  items: TransactionLog[]
  total: number
  page: number
  pageSize: number
}

interface LogSummary {
  totalErrors: number
  note: string
}

export default function LogsPage() {
  const [logs, setLogs] = useState<LogsData | null>(null)
  const [summary, setSummary] = useState<LogSummary | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string>("")
  const [search, setSearch] = useState("")
  const [methodFilter, setMethodFilter] = useState("")
  const [statusFilter, setStatusFilter] = useState("")

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const [logsRes, summaryRes] = await Promise.all([
          fetch("/api/logs", { credentials: "include" }),
          fetch("/api/logs/summary", { credentials: "include" }),
        ])

        if (!logsRes.ok || !summaryRes.ok) throw new Error("Failed to fetch logs")

        const logsData = await logsRes.json()
        const summaryData = await summaryRes.json()

        setLogs(logsData)
        setSummary(summaryData)
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load logs")
      } finally {
        setIsLoading(false)
      }
    }

    fetchLogs()
  }, [])

  if (isLoading) return <div className="text-center py-12">Loading logs...</div>
  if (error) return <div className="text-center py-12 text-[color:var(--destructive-500)]">{error}</div>

  const getStatusColor = (status: number) => {
    if (status >= 200 && status < 300) return "badge-success"
    if (status >= 400 && status < 500) return "badge-warning"
    if (status >= 500) return "badge-destructive"
    return "badge-accent"
  }

  const getMethodColor = (method: string) => {
    switch (method) {
      case "GET":
        return "text-blue-500"
      case "POST":
        return "text-green-500"
      case "PATCH":
        return "text-yellow-500"
      case "DELETE":
        return "text-red-500"
      default:
        return "text-gray-500"
    }
  }

  const filteredLogs =
    logs?.items.filter((log) => {
      const matchesSearch = log.endpoint.toLowerCase().includes(search.toLowerCase())
      const matchesMethod = !methodFilter || log.http_method === methodFilter
      const matchesStatus = !statusFilter || log.status_code.toString().startsWith(statusFilter)
      return matchesSearch && matchesMethod && matchesStatus
    }) || []

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold mb-2">Activity Logs</h1>
        <p className="text-[color:var(--muted)]">Monitor your API activity and system events</p>
      </div>

      {/* Summary Banner */}
      {summary && summary.totalErrors > 0 && (
        <Card className="p-4 border-l-4 border-[color:var(--warning-500)] bg-[color:var(--warning-500)]/5">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-[color:var(--warning-500)] flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-[color:var(--warning-500)]">{summary.totalErrors} errors detected</p>
              <p className="text-sm text-[color:var(--muted)]">{summary.note}</p>
            </div>
          </div>
        </Card>
      )}

      {/* Filters */}
      <Card className="p-6">
        <h3 className="font-semibold mb-4">Filters</h3>
        <div className="grid md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">Search Endpoint</label>
            <Input placeholder="e.g., /api/investments" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">HTTP Method</label>
            <select value={methodFilter} onChange={(e) => setMethodFilter(e.target.value)} className="input-base">
              <option value="">All Methods</option>
              <option value="GET">GET</option>
              <option value="POST">POST</option>
              <option value="PATCH">PATCH</option>
              <option value="DELETE">DELETE</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Status Code</label>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-base">
              <option value="">All Status</option>
              <option value="2">2xx Success</option>
              <option value="4">4xx Client Error</option>
              <option value="5">5xx Server Error</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Logs Table */}
      <Card className="p-6">
        <h3 className="font-semibold mb-4">Recent Activity ({filteredLogs.length})</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[color:var(--border)]">
                <th className="text-left py-3 px-4 font-medium text-[color:var(--muted)]">Endpoint</th>
                <th className="text-left py-3 px-4 font-medium text-[color:var(--muted)]">Method</th>
                <th className="text-left py-3 px-4 font-medium text-[color:var(--muted)]">Status</th>
                <th className="text-left py-3 px-4 font-medium text-[color:var(--muted)]">Error</th>
                <th className="text-right py-3 px-4 font-medium text-[color:var(--muted)]">Time</th>
              </tr>
            </thead>
            <tbody>
              {filteredLogs.map((log, idx) => (
                <tr
                  key={log.id}
                  className={`border-b border-[color:var(--border)] ${idx % 2 === 0 ? "bg-[color:var(--surface-2)]/30" : ""}`}
                >
                  <td className="py-3 px-4 font-mono text-xs">{log.endpoint}</td>
                  <td className="py-3 px-4">
                    <span className={`font-semibold ${getMethodColor(log.http_method)}`}>{log.http_method}</span>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`${getStatusColor(log.status_code)}`}>{log.status_code}</span>
                  </td>
                  <td className="py-3 px-4 text-[color:var(--destructive-500)]">{log.error_message || "-"}</td>
                  <td className="text-right py-3 px-4 text-[color:var(--muted)]">
                    {new Date(log.created_at).toLocaleTimeString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
