'use client'

import { useState, useMemo } from 'react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { ArrowUpDown, Download } from 'lucide-react'
import * as Papa from 'papaparse'

type Student = {
  name: string
  address: string
  distance: number
  duration: number
}

type SortConfig = {
  key: keyof Student
  direction: 'ascending' | 'descending'
}

export function DistanceTable({ students }: { students: Student[] }) {
  const [sortConfig, setSortConfig] = useState<SortConfig>({ key: 'distance', direction: 'descending' })

  const sortedStudents = useMemo(() => {
    let sortableItems = [...students].filter(s => s.distance >= 0) // Exclude errored items from sorting
    const erroredItems = [...students].filter(s => s.distance < 0)

    if (sortConfig !== null) {
      sortableItems.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === 'ascending' ? -1 : 1
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === 'ascending' ? 1 : -1
        }
        return 0
      })
    }
    return [...sortableItems, ...erroredItems]; // Show errored items at the bottom
  }, [students, sortConfig])

  const requestSort = (key: keyof Student) => {
    let direction: 'ascending' | 'descending' = 'ascending'
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending'
    } else if (sortConfig && sortConfig.key === key && sortConfig.direction === 'descending') {
        direction = 'ascending'
    }
    setSortConfig({ key, direction })
  }

  const handleExport = () => {
    const csvData = sortedStudents.map(s => ({
      '학생 명': s.name,
      '학생 주소지': s.address,
      '거리 (km)': s.distance < 0 ? '계산 오류' : s.distance,
      '예상 시간 (분)': s.duration < 0 ? '계산 오류' : s.duration,
    }))
    const csv = Papa.unparse(csvData)
    const blob = new Blob(["\uFEFF" + csv], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', 'student_distances.csv')
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }
  
  const getSortIndicator = (name: keyof Student) => {
    if (!sortConfig || sortConfig.key !== name) {
      return <ArrowUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />;
    }
    if (sortConfig.direction === 'ascending') {
      return <span className="ml-2">▲</span>;
    }
    return <span className="ml-2">▼</span>;
  };

  return (
    <Card className="w-full shadow-lg transition-all duration-500 animate-in fade-in-0">
      <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
            <CardTitle>계산 결과</CardTitle>
            <CardDescription>대중교통 기준 거리가 먼 순서대로 정렬되었습니다.</CardDescription>
        </div>
        <Button onClick={handleExport} className="w-full sm:w-auto">
            <Download className="mr-2 h-4 w-4" />
            CSV로 내보내기
        </Button>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[25%]">
                  <Button variant="ghost" className="p-0 font-semibold hover:bg-transparent" onClick={() => requestSort('name')}>
                    학생 명
                    {getSortIndicator('name')}
                  </Button>
                </TableHead>
                <TableHead className="w-[45%] font-semibold">학생 주소지</TableHead>
                <TableHead className="w-[15%]">
                  <Button variant="ghost" className="p-0 font-semibold hover:bg-transparent" onClick={() => requestSort('distance')}>
                    거리 (km)
                    {getSortIndicator('distance')}
                  </Button>
                </TableHead>
                <TableHead className="w-[15%]">
                  <div className="flex justify-end">
                    <Button variant="ghost" className="p-0 font-semibold hover:bg-transparent" onClick={() => requestSort('duration')}>
                      예상 시간 (분)
                      {getSortIndicator('duration')}
                    </Button>
                  </div>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedStudents.map((student, index) => (
                <TableRow key={`${student.name}-${index}`} className={student.distance < 0 ? 'bg-destructive/10' : ''}>
                  <TableCell className="font-medium">{student.name}</TableCell>
                  <TableCell className="text-muted-foreground">{student.address}</TableCell>
                  <TableCell>{student.distance < 0 ? '계산 오류' : student.distance}</TableCell>
                  <TableCell className="text-right">{student.duration < 0 ? '계산 오류' : student.duration}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}
