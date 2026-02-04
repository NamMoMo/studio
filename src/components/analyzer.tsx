'use client'

import { useActionState, useRef, useEffect, useState } from 'react'
import { Route, Upload, UserPlus, List, X } from 'lucide-react'

import { analyzeDistances, analyzeManualDistances } from '@/app/actions'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { DistanceTable } from '@/components/distance-table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useToast } from '@/hooks/use-toast'
import type { State, ManualStudentInput } from '@/app/types'

export function Analyzer() {
  const { toast } = useToast()

  // For Excel upload
  const initialExcelState: State = {}
  const [excelState, excelFormAction, isExcelPending] = useActionState(analyzeDistances, initialExcelState)
  const excelFormRef = useRef<HTMLFormElement>(null)

  // For manual input
  const [manualStudents, setManualStudents] = useState<ManualStudentInput[]>([])
  const [manualName, setManualName] = useState('')
  const [manualAddress, setManualAddress] = useState('')
  const [manualAnalysisResult, setManualAnalysisResult] = useState<State>({})
  const [isManualPending, setIsManualPending] = useState(false)
  const [activeTab, setActiveTab] = useState('excel');

  useEffect(() => {
    if (excelState?.students && excelState.students.length > 0) {
      excelFormRef.current?.reset()
    }
  }, [excelState?.students])
  
  useEffect(() => {
    if(excelState?.message && !excelState.students) {
      toast({
        variant: "destructive",
        title: "파일 업로드 오류",
        description: excelState.message,
      })
    }
  }, [excelState?.message, excelState?.students, toast])

  const handleAddStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualName.trim() && manualAddress.trim()) {
      setManualStudents([...manualStudents, { name: manualName.trim(), address: manualAddress.trim() }])
      setManualName('')
      setManualAddress('')
    } else {
       toast({
        variant: "destructive",
        title: "입력 오류",
        description: "학생 명과 주소를 모두 입력해주세요.",
      })
    }
  }
  
  const handleRemoveStudent = (index: number) => {
    setManualStudents(manualStudents.filter((_, i) => i !== index));
  };

  const handleManualAnalyze = async () => {
    if (manualStudents.length === 0) {
      toast({
        variant: "destructive",
        title: "입력 오류",
        description: "학생 정보를 하나 이상 추가해주세요.",
      });
      return;
    }
    setIsManualPending(true)
    const result = await analyzeManualDistances(manualStudents)
    setManualAnalysisResult(result)
    setIsManualPending(false)
    if (result.message) {
      toast({
        variant: "destructive",
        title: "계산 오류",
        description: result.message,
      })
    }
  }
  
  const students = activeTab === 'excel' ? excelState?.students : manualAnalysisResult?.students;

  return (
    <div className="space-y-8">
      <Tabs defaultValue="excel" className="w-full" onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="excel">엑셀 업로드</TabsTrigger>
          <TabsTrigger value="manual">직접 입력</TabsTrigger>
        </TabsList>
        <TabsContent value="excel">
          <Card className="w-full shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="h-6 w-6" />
                엑셀 파일 업로드
              </CardTitle>
              <CardDescription>
                '학생 명'과 '학생 주소지' 열이 포함된 엑셀 파일을 업로드해주세요.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form ref={excelFormRef} action={excelFormAction} className="space-y-4">
                <div className="grid w-full items-center gap-1.5">
                  <Label htmlFor="file">Excel File</Label>
                  <Input id="file" name="file" type="file" required accept=".xlsx, .xls" />
                </div>
                <Button type="submit" disabled={isExcelPending}>
                  <Route className="mr-2 h-4 w-4" />
                  {isExcelPending ? '계산 중...' : '거리 계산하기'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="manual">
           <Card className="w-full shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserPlus className="h-6 w-6" />
                학생 정보 직접 입력
              </CardTitle>
              <CardDescription>
                학생 이름과 주소를 입력하고 리스트에 추가하세요.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAddStudent} className="space-y-4">
                <div className="flex flex-col gap-4 sm:flex-row">
                    <div className="grid w-full items-center gap-1.5">
                      <Label htmlFor="name">학생 명</Label>
                      <Input id="name" value={manualName} onChange={(e) => setManualName(e.target.value)} placeholder="예: 홍길동" />
                    </div>
                    <div className="grid w-full items-center gap-1.5">
                      <Label htmlFor="address">학생 주소지</Label>
                      <Input id="address" value={manualAddress} onChange={(e) => setManualAddress(e.target.value)} placeholder="예: 경기도 포천시 해룡로 120" />
                    </div>
                </div>
                <Button type="submit">
                  <UserPlus className="mr-2 h-4 w-4" />
                  학생 추가하기
                </Button>
              </form>

              {manualStudents.length > 0 && (
                <div className="mt-6 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <h3 className="font-semibold flex items-center gap-2"><List className="h-5 w-5" /> 학생 목록</h3>
                        <Button onClick={handleManualAnalyze} disabled={isManualPending || manualStudents.length === 0}>
                            <Route className="mr-2 h-4 w-4" />
                            {isManualPending ? '계산 중...' : '거리 계산하기'}
                        </Button>
                    </div>
                  <div className="rounded-md border">
                    <ul className="divide-y divide-border">
                      {manualStudents.map((student, index) => (
                        <li key={index} className="flex items-center justify-between p-3 gap-2">
                          <div className="flex-1 min-w-0">
                            <p className="font-medium truncate">{student.name}</p>
                            <p className="text-sm text-muted-foreground truncate">{student.address}</p>
                          </div>
                          <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0" onClick={() => handleRemoveStudent(index)}>
                            <X className="h-4 w-4" />
                            <span className="sr-only">Remove</span>
                          </Button>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {students && students.length > 0 && (
        <DistanceTable students={students} />
      )}
    </div>
  )
}
