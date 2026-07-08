import { z } from "zod";
import {
  phishingTypes,
  playbookCategories,
  scenarioCategories,
} from "@/lib/content";

export const AiActionSchema = z.enum([
  "phishing.generate",
  "phishing.evaluate",
  "phishing.analyze",
  "scenario.generate",
  "scenario.evaluate",
  "guide.generate",
  "guide.compare",
  "compliance.answer",
  "reference.answer",
  "cve.explain",
  "followup.rewrite",
  "quiz.generate",
]);

// Generation selectors accept only the canonical options the UI offers, so
// the API cannot be driven with arbitrary prompt text.
export const PhishingGenerateInputSchema = z.object({
  emailType: z.enum(phishingTypes),
});

export const PhishingEmailSchema = z.object({
  subject: z.string().min(3).max(160),
  from: z.string().min(3).max(160),
  body: z.string().min(40).max(2200),
  hiddenRedFlags: z.array(z.string().min(3).max(200)).min(3).max(6),
  coachingHint: z.string().min(10).max(240),
});

export const PhishingEvaluateInputSchema = z.object({
  email: PhishingEmailSchema,
  explanation: z.string().min(10).max(3000),
});

export const EvaluationSchema = z.object({
  verdict: z.enum(["strong", "mixed", "needs work"]),
  summary: z.string().min(10).max(400),
  strengths: z.array(z.string().min(3).max(240)).max(5),
  missedSignals: z.array(z.string().min(3).max(240)).max(5),
  signalBreakdown: z
    .array(
      z.object({
        theme: z.string().min(3).max(120),
        analystRead: z.string().min(8).max(220),
        coaching: z.string().min(8).max(220),
      }),
    )
    .min(2)
    .max(4),
  nextSteps: z.array(z.string().min(3).max(240)).min(2).max(5),
});

export const PhishingAnalyzeInputSchema = z.object({
  emailText: z.string().min(10).max(6000),
});

export const EmailAnalysisSchema = z.object({
  verdict: z.enum(["likely phishing", "needs verification", "likely legitimate"]),
  confidence: z.enum(["low", "medium", "high"]),
  indicators: z.array(z.string().min(3).max(280)).min(1).max(6),
  recommendedActions: z.array(z.string().min(3).max(240)).min(2).max(6),
  escalationNote: z.string().min(10).max(320),
});

export const ScenarioGenerateInputSchema = z.object({
  category: z.enum(scenarioCategories),
});

export const ScenarioSchema = z.object({
  title: z.string().min(3).max(160),
  category: z.string().min(3).max(140),
  situation: z.string().min(40).max(2000),
  affectedSystems: z.array(z.string().min(3).max(200)).min(2).max(6),
  initialIndicators: z.array(z.string().min(3).max(220)).min(2).max(6),
  businessImpact: z.array(z.string().min(3).max(220)).min(2).max(6),
  userObjective: z.string().min(10).max(240),
});

export const ScenarioEvaluateInputSchema = z.object({
  scenario: ScenarioSchema,
  responseStrategy: z.string().min(20).max(4000),
});

export const ScenarioReviewSchema = z.object({
  assessment: z.string().min(10).max(400),
  strengths: z.array(z.string().min(3).max(240)).max(5),
  gaps: z.array(z.string().min(3).max(240)).max(5),
  recommendedSequence: z.array(z.string().min(3).max(240)).min(3).max(7),
  reportingNotes: z.array(z.string().min(3).max(240)).max(5),
});

export const GuideGenerateInputSchema = z.object({
  category: z.enum(playbookCategories),
});

export const GuideSchema = z.object({
  summary: z.string().min(10).max(420),
  phases: z
    .array(
      z.object({
        phase: z.string().min(3).max(80),
        actions: z.array(z.string().min(3).max(240)).min(2).max(6),
      }),
    )
    .min(5)
    .max(6),
  reporting: z.array(z.string().min(3).max(240)).min(2).max(5),
  communications: z.array(z.string().min(3).max(240)).min(2).max(5),
  lessonsLearned: z.array(z.string().min(3).max(240)).min(2).max(5),
});

export const GuideCompareInputSchema = z.object({
  guide: GuideSchema,
  draft: z.string().min(30).max(5000),
});

export const GuideComparisonSchema = z.object({
  summary: z.string().min(10).max(420),
  alignedAreas: z.array(z.string().min(3).max(240)).min(2).max(5),
  missingAreas: z.array(z.string().min(3).max(240)).min(2).max(5),
  riskyGaps: z.array(z.string().min(3).max(240)).max(5),
  nextImprovements: z.array(z.string().min(3).max(240)).min(2).max(6),
});

export const AdviceInputSchema = z.object({
  query: z.string().min(5).max(3000),
});

export const AdviceSchema = z.object({
  summary: z.string().min(10).max(420),
  keyPoints: z.array(z.string().min(3).max(260)).min(2).max(6),
  recommendedActions: z.array(z.string().min(3).max(240)).min(2).max(6),
  caution: z.string().min(10).max(280),
  sourceTitles: z.array(z.string().min(3).max(180)).max(4),
});

export const CveExplainInputSchema = z.object({
  id: z
    .string()
    .min(3)
    .max(40)
    .regex(/^[A-Za-z0-9 -]+$/, "CVE id contains unsupported characters."),
  summary: z.string().min(10).max(2200),
  severity: z.string().nullable(),
  score: z.number().nullable(),
  vector: z.string().nullable(),
  weakness: z.string().nullable(),
  hasKev: z.boolean(),
});

export const CveExplainSchema = z.object({
  summary: z.string().min(10).max(420),
  severityContext: z.string().min(10).max(280),
  operatorImpact: z.string().min(10).max(320),
  likelyTargets: z.array(z.string().min(3).max(200)).min(2).max(5),
  firstChecks: z.array(z.string().min(3).max(220)).min(3).max(6),
});

export const FollowUpGoalSchema = z.enum([
  "plain_language",
  "top_actions",
  "manager_brief",
  "deeper_explanation",
]);

export const FollowUpInputSchema = z.object({
  content: z.string().min(20).max(8000),
  goal: FollowUpGoalSchema,
  contextLabel: z
    .string()
    .min(3)
    .max(120)
    .regex(
      /^[\w\s.,:()/'&-]+$/,
      "Context label contains unsupported characters.",
    ),
});

export const FollowUpSchema = z.object({
  headline: z.string().min(3).max(160),
  summary: z.string().min(10).max(420),
  bullets: z.array(z.string().min(3).max(240)).min(2).max(5),
});

export const QuizGenerateInputSchema = z.object({
  numQuestions: z.number().int().min(2).max(12),
});

export const QuizSchema = z.object({
  headline: z.string().min(10).max(160),
  questions: z
    .array(
      z.object({
        prompt: z.string().min(10).max(280),
        options: z
          .array(
            z.object({
              id: z.enum(["A", "B", "C", "D"]),
              label: z.string().min(2).max(180),
            }),
          )
          .length(4),
        correctOption: z.enum(["A", "B", "C", "D"]),
        explanation: z.string().min(10).max(320),
      }),
    )
    .min(2)
    .max(12),
});

export type AiAction = z.infer<typeof AiActionSchema>;
export type PhishingEmail = z.infer<typeof PhishingEmailSchema>;
export type Evaluation = z.infer<typeof EvaluationSchema>;
export type EmailAnalysis = z.infer<typeof EmailAnalysisSchema>;
export type Scenario = z.infer<typeof ScenarioSchema>;
export type ScenarioReview = z.infer<typeof ScenarioReviewSchema>;
export type Guide = z.infer<typeof GuideSchema>;
export type GuideComparison = z.infer<typeof GuideComparisonSchema>;
export type Advice = z.infer<typeof AdviceSchema>;
export type CveExplain = z.infer<typeof CveExplainSchema>;
export type FollowUp = z.infer<typeof FollowUpSchema>;
export type Quiz = z.infer<typeof QuizSchema>;
