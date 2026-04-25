import express from "express";
import dotenv from "dotenv";
import cors from "cors";

dotenv.config();

const app = express();
const PORT = 5000;

//Middleware 
app.use(cors());
app.use(express.json());

//API
app.post("/analyze", async (req, res) => {
  try {
    const { resumeText } = req.body || {};

    // safety check
    if (!resumeText) {
      return res.status(400).json({
        error: "resumeText is required"
      });
    }

    //call Groq API
    const response = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${process.env.GROQ_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "llama-3.1-8b-instant",
          messages: [
            {
              role: "system",
              content: `
You are an AI resume analyzer.

Analyze the given resume and return:

1. Skills
2. Strengths
3. Weaknesses
4. Suggestions

Keep output clean and structured.
              `
            },
            {
              role: "user",
              content: resumeText
            }
          ]
        })
      }
    );

    const data = await response.json();

    // debug log
    console.log("Groq Response:", data);

    //Safe response handling
    if (!data || !data.choices || !data.choices.length) {
      return res.status(500).json({
        error: "Invalid response from AI"
      });
    }

    res.json({
      result: data.choices[0].message.content
    });

  } catch (error) {
    console.error("Error:", error);
    res.status(500).json({
      error: "Something went wrong"
    });
  }
});

//sttarting server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});