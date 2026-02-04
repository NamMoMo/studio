'use server'

import * as xlsx from 'xlsx';
import { calculateDistance } from '@/ai/flows/calculate-distance';
import type { Student, State, ManualStudentInput } from './types';

export async function analyzeDistances(prevState: State, formData: FormData): Promise<State> {
  const file = formData.get('file') as File;

  if (!file || file.size === 0) {
    return { message: '엑셀 파일을 업로드해주세요.' };
  }

  try {
    const buffer = await file.arrayBuffer();
    const workbook = xlsx.read(buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const data = xlsx.utils.sheet_to_json(worksheet) as { '학생 명': string, '학생 주소지': string }[];

    if (!data || data.length === 0 || !data[0]['학생 명'] || !data[0]['학생 주소지']) {
      return { message: '엑셀 파일에 데이터가 없거나 형식이 올바르지 않습니다. "학생 명"과 "학생 주소지" 열이 필요합니다.' };
    }
    
    const studentsWithDistancePromises = data.map(async (row) => {
      if (typeof row === 'object' && row !== null && '학생 명' in row && '학생 주소지' in row && row['학생 주소지']) {
        try {
          const { distance, duration } = await calculateDistance({ studentAddress: row['학생 주소지'] });
          return {
            name: row['학생 명'],
            address: row['학생 주소지'],
            distance: parseFloat(distance.toFixed(2)),
            duration: Math.round(duration)
          };
        } catch (e) {
            console.error(`Could not calculate distance for ${row['학생 명']}:`, e);
            return {
                name: row['학생 명'],
                address: row['학생 주소지'],
                distance: -1,
                duration: -1
            };
        }
      }
      return null;
    });

    const studentsWithDistance = (await Promise.all(studentsWithDistancePromises))
      .filter((student): student is Student => student !== null);
    
    if (studentsWithDistance.length === 0) {
        return { message: '파일에서 유효한 학생 데이터를 찾을 수 없거나 거리 계산에 실패했습니다.' };
    }

    return { students: studentsWithDistance };
  } catch (error) {
    console.error(error);
    return { message: '파일을 처리하거나 거리를 계산하는 중 오류가 발생했습니다. 파일 형식을 확인해주세요.' };
  }
}

export async function analyzeManualDistances(students: ManualStudentInput[]): Promise<State> {
  if (!students || students.length === 0) {
    return { message: '학생 정보를 추가해주세요.' };
  }

  try {
    const studentsWithDistancePromises = students.map(async (student) => {
        try {
          const { distance, duration } = await calculateDistance({ studentAddress: student.address });
          return {
            name: student.name,
            address: student.address,
            distance: parseFloat(distance.toFixed(2)),
            duration: Math.round(duration)
          };
        } catch (e) {
            console.error(`Could not calculate distance for ${student.name}:`, e);
            return {
                name: student.name,
                address: student.address,
                distance: -1,
                duration: -1
            };
        }
    });

    const studentsWithDistance = await Promise.all(studentsWithDistancePromises);

    if (studentsWithDistance.every(s => s.distance === -1)) {
       return { message: '모든 학생의 거리 계산에 실패했습니다.' };
    }

    return { students: studentsWithDistance };
  } catch (error) {
    console.error(error);
    return { message: '거리를 계산하는 중 오류가 발생했습니다.' };
  }
}
