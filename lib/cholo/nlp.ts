import { generateObject } from 'ai'
import { google } from '@ai-sdk/google'
import { z } from 'zod'

/**
 * Natural Language Parser ("The Voice")
 * Converts user input to a structured trip specification using Gemini.
 */

const TripSpecSchema = z.object({
  budget: z.number().min(500).max(100000).describe('Budget in BDT'),
  groupSize: z.number().min(1).max(20).describe('Number of people'),
  comfortLevel: z.enum(['budget', 'mixed', 'comfort']).describe('Comfort preference'),
  categories: z.array(z.string()).describe('Preferred activity categories'),
  duration: z.enum(['1-2', '2-4', '4-6', '6-8']).describe('Trip duration in hours'),
  timeOfDay: z.enum(['morning', 'afternoon', 'evening', 'any']).describe('Preferred time'),
  weather: z.string().optional().describe('Weather preferences or concerns'),
  specialRequirements: z.string().optional().describe('Any special needs'),
})

export type TripSpec = z.infer<typeof TripSpecSchema>

/**
 * Parse natural language input into a structured trip spec.
 * Uses Gemini with structured output for consistency.
 */
export async function parseNaturalLanguage(
  userInput: string,
  context?: {
    userBudget?: number
    preferredMode?: string
    groupSize?: number
  }
): Promise<TripSpec> {
  try {
    const { object } = await generateObject({
      model: google('gemini-3-flash'),
      schema: TripSpecSchema,
      prompt: `
You are a travel planning assistant for CholoGo, a Dhaka trip generator. 
A user has provided input about their desired trip. Parse this into structured data.

User input: "${userInput}"

Context:
- User's preferred budget: ${context?.userBudget || 'not specified'} BDT
- User's preferred mode: ${context?.preferredMode || 'balanced'}
- Group size: ${context?.groupSize || 1} people

Extract and return a JSON object with the trip specification. 
Categories should be from: food, heritage, cafe, art, shopping, park, nightlife, adventure, culture, market, viewpoint
Duration should match the intent (if they say "quick" use 1-2 or 2-4, if "full day" use 6-8)
Budget should be realistic for Dhaka activities.
`,
    })
    return object
  } catch (error) {
    console.error('[CholoGo] NLP parse error:', error)
    // Fallback to defaults if parsing fails
    return {
      budget: 2000,
      groupSize: 1,
      comfortLevel: 'mixed',
      categories: ['food', 'heritage'],
      duration: '4-6',
      timeOfDay: 'any',
    }
  }
}

/**
 * Generate a natural language description of a scored itinerary.
 * Used for the chat companion to explain why a trip scored well.
 */
export async function generateTripNarrative(
  title: string,
  stops: Array<{ name: string; category: string; estCost: number }>,
  scores: {
    budget: number
    distance: number
    safety: number
    comfort: number
    rating: number
  }
) {
  const prompt = `
You are CholoGo's AI companion. Explain why this trip is a great choice in 2-3 sentences, conversational tone.

Trip: "${title}"
Stops: ${stops.map((s) => `${s.name} (${s.category}, ৳${s.estCost})`).join(', ')}

Score breakdown:
- Budget fit: ${scores.budget}/100
- Distance efficiency: ${scores.distance}/100
- Safety: ${scores.safety}/100
- Comfort: ${scores.comfort}/100
- Ratings: ${scores.rating}/100

Be encouraging and highlight the best aspects!
`

  try {
    const { text } = await generateObject({
      model: google('gemini-3-flash'),
      schema: z.object({ narrative: z.string() }),
      prompt,
    })
    return text || 'This is a great itinerary!'
  } catch {
    return 'This itinerary has been crafted just for you!'
  }
}
