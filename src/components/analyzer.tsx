'use client'

import { useActionState, useRef, useEffect } from 'react'
import { Route, Upload } from 'lucide-react'

import { analyzeDistances, type State } from '@/app/actions'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { DistanceTable } from '@/components/distance-table'

export function Analyzer() {
  const initialState: State = {}
  const [state, formAction, isPending] = useActionState(analyzeDistances, initialState)
  const formRef = useRef<HTMLFormElement>(null)

  useEffect(() => {
    if (state?.students && state.students.length > 0) {
      formRef.current?.reset()
    }
  }, [state?.students])

  return (
    <div className="space-y-8">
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
          <form ref={formRef} action={formAction} className="space-y-4">
            <div className="grid w-full items-center gap-1.5">
              <Label htmlFor="file">Excel File</Label>
              <Input id="file" name="file" type="file" required accept=".xlsx, .xls" />
            </div>
            <Button type="submit" disabled={isPending}>
              <Route className="mr-2 h-4 w-4" />
              {isPending ? '계산 중...' : '거리 계산하기'}
            </Button>
          </form>
          {state?.message && <p className="mt-4 text-sm text-destructive">{state.message}</p>}
        </CardContent>
      </Card>

      {state?.students && state.students.length > 0 && (
        <DistanceTable students={state.students} />
      )}
    </div>
  )
}
