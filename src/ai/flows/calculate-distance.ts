'use server';
/**
 * @fileOverview A flow to calculate distance and travel time.
 *
 * - calculateDistance - A function that calculates distance.
 * - CalculateDistanceInput - The input type for the calculateDistance function.
 * - CalculateDistanceOutput - The return type for the calculateDistance function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const UNIVERSITY_ADDRESS = '경기도 포천시 해룡로 120, 차의과학대학교';

const CalculateDistanceInputSchema = z.object({
  studentAddress: z.string().describe("The student's address."),
});
export type CalculateDistanceInput = z.infer<typeof CalculateDistanceInputSchema>;

const CalculateDistanceOutputSchema = z.object({
  distance: z.number().describe('The distance in kilometers.'),
  duration: z.number().describe('The travel time in minutes using public transportation.'),
});
export type CalculateDistanceOutput = z.infer<typeof CalculateDistanceOutputSchema>;

const prompt = ai.definePrompt({
    name: 'distanceCalculatorPrompt',
    input: { schema: CalculateDistanceInputSchema },
    output: { schema: CalculateDistanceOutputSchema },
    prompt: `You are a helpful assistant that calculates travel distance and time.
    Calculate the distance and travel time using public transportation from the student's address to the university.
    
    Student Address: {{{studentAddress}}}
    University Address: ${UNIVERSITY_ADDRESS}
    
    Return only the distance in kilometers and the duration in minutes. The output should be a JSON object matching the requested schema.
    `,
});

const calculateDistanceFlow = ai.defineFlow(
  {
    name: 'calculateDistanceFlow',
    inputSchema: CalculateDistanceInputSchema,
    outputSchema: CalculateDistanceOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    if (!output) {
      throw new Error('Failed to get distance calculation from AI model.');
    }
    return output;
  }
);

export async function calculateDistance(input: CalculateDistanceInput): Promise<CalculateDistanceOutput> {
  return calculateDistanceFlow(input);
}
