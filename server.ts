import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Configuration for parsed payloads
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

let aiClient: GoogleGenAI | null = null;

// Lazy initialization of Gemini SDK
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is not configured. Please add it to your secrets or the environment.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// REST route to analyze a single resume against a JD
app.post("/api/analyze", async (req, res) => {
  try {
    const { resumeBase64, resumeName, resumeText, jobDescription, mimeType = "application/pdf" } = req.body;

    if (!resumeBase64 && (!resumeText || !resumeText.trim())) {
      return res.status(400).json({ error: "Missing required resume content. Please select/upload a PDF or enter a Resume Description." });
    }
    if (!jobDescription || !jobDescription.trim()) {
      return res.status(400).json({ error: "Job description is empty or missing." });
    }

    const ai = getGeminiClient();

    // Prepare inputs as outlined in the Gemini guidelines
    const contents: any[] = [];
    
    if (resumeBase64) {
      contents.push({
        inlineData: {
          mimeType: mimeType,
          data: resumeBase64,
        },
      });
    } else {
      contents.push({
        text: `Applicant Specified Resume Text / Career Description:\n"""\n${resumeText}\n"""`
      });
    }

    const promptMessage = `
      You are an expert HR Specialist, Recruiting Partner, and Technical Recruiter.
      Evaluate the candidate's attached resume details against the following target Job Description (JD).
      
      Determine if the candidate has the relevant skills, qualifications, education, and years of experience.
      Assign an alignment score from 0 to 100 based on standard industry relevance and fit:
      - 90-100: Exceptional fit; possesses all core skills, ample experience, excellent background match.
      - 70-89: Strongly qualified; has most major skills, matching experience, some secondary skills missing but quickly learnable.
      - 50-69: Partially qualified; lacks several core skills or has fewer years of experience than desired, but shows potential.
      - 0-49: Poor fit or mismatched career directory/level of seniority.

      Extract the details precisely from the resume and map them into the requested response schema format.

      Target Job Description:
      """
      ${jobDescription}
      """

      ${resumeName ? `Note: The uploaded filename or candidate context is titled "${resumeName}". Keep this in mind when guessing/extracting applicant details if not explicitly present in the text.` : ''}
    `;

    contents.push({ text: promptMessage });

    // High fidelity schema matching
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            candidateName: {
              type: Type.STRING,
              description: "The full name of the candidate. If not explicitly found in text or filename, use a placeholder like 'Candidate Description' or derive from the context."
            },
            email: {
              type: Type.STRING,
              description: "The applicant's primary email address. If missing, return a dummy email address like '[name]@example.com' or placeholder."
            },
            phone: {
              type: Type.STRING,
              description: "The applicant's telephone number. If missing, return empty string."
            },
            matchScore: {
              type: Type.INTEGER,
              description: "Overall alignment match percentage from 0 to 100."
            },
            summary: {
              type: Type.STRING,
              description: "A succinct, high-level, 1-2 sentence overview summarizing their overall profile fit."
            },
            experienceYears: {
              type: Type.NUMBER,
              description: "Total visible years of experience across their CV (as integer or precise decimal)."
            },
            education: {
              type: Type.STRING,
              description: "The highest academic degree captured (e.g., MS Computer Science, BS in Economics) or 'Not Specified'."
            },
            matchedSkills: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Key skills matching the JD requirements."
            },
            missingSkills: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Important requirements from the JD that are not met or specified in the resume."
            },
            keyStrengths: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Top 3 notable competitive metrics, qualifications, or accolades indicating high fit."
            },
            areasForImprovement: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Key areas of shortcomings, skill gaps, or experience differences compared to the JD."
            },
            extractedResumeTextSummarized: {
              type: Type.STRING,
              description: "A beautifully structured markdown overview summarizing key projects, employment records, and skills from the resume, to serve as a fast preview for recruiters."
            }
          },
          required: [
            "candidateName",
            "email",
            "phone",
            "matchScore",
            "summary",
            "experienceYears",
            "education",
            "matchedSkills",
            "missingSkills",
            "keyStrengths",
            "areasForImprovement",
            "extractedResumeTextSummarized"
          ]
        }
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("Received an empty response from Gemini parsing service.");
    }

    const report = JSON.parse(resultText.trim());
    res.json({ success: true, report });

  } catch (error: any) {
    console.error("Error analyzing CV:", error);
    res.status(500).json({ 
      success: false, 
      error: error.message || "An internal error occurred during resume analysis." 
    });
  }
});

// Configure Vite or production folder serving
async function setupServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production serving static assets
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server is running at http://0.0.0.0:${PORT}`);
  });
}

setupServer();
