import { Analyzer } from '@/components/analyzer'

export default function Home() {
  return (
    <main className="flex min-h-screen w-full flex-col items-center bg-background p-4 sm:p-8">
      <div className="w-full max-w-4xl">
        <header className="mb-8 text-center">
          <h1 className="font-headline text-4xl font-bold tracking-tight text-primary sm:text-5xl">
            Distance Analyzer
          </h1>
          <p className="mt-2 text-lg text-muted-foreground">
            학생 주소와 차의과학대학교 간의 거리를 계산하고 정렬합니다.
          </p>
        </header>
        <Analyzer />
      </div>
    </main>
  )
}
