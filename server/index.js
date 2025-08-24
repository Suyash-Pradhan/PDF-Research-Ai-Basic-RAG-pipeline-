import express from 'express';
import multer from 'multer';
import cors from 'cors';
import { Queue } from "bullmq";
import path from 'path';
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import { QdrantClient } from "@qdrant/js-client-rest";
import { QdrantVectorStore } from "@langchain/qdrant";
import { GoogleGenAI } from "@google/genai";
import 'dotenv/config';



const app = express();
app.use(cors());
app.use(express.json());
const queue = new Queue("file_uplode", {
  connection: {
    host: 'localhost',
    port: 6379
  }
});

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/')
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
    cb(null, `${uniqueSuffix}-${file.originalname}`)
  }
})

const upload = multer({ storage: storage })

app.get('/', (req, res) => {
  res.send('Hello World!');
});
app.post('/uplode/pdf', upload.single('pdf'), async (req, res) => {

  await queue.add("file_added", JSON.stringify({
    filename: req.file.originalname,
    destination: req.file.destination,
    path: req.file.path
  })
  );
  return res.json({ message: 'uploaded' });
})



app.get('/chat', async (req, res) => {
  const ai = new GoogleGenAI({ apiKey: process.env.Gemini_KEY });

  const userquery = ``;
  const embeddings = new GoogleGenerativeAIEmbeddings({
    model: 'models/embedding-001',
    apiKey: process.env.Gemini_KEY,
  });
  const vectorStore = await QdrantVectorStore.fromExistingCollection(embeddings, {
    url: 'http://localhost:6333/',
    collectionName: "pdf_docs",
  });
  const retriever = vectorStore.asRetriever({

    k: 20,
  });
  const resw = await retriever.invoke(userquery);
  const SYSTEM_PROMPT=`You are a helpful AI assistant. Use the following pieces of context to answer the question at the end. If you don't know the answer, just say that you don't know, don't try to make up an answer. Question: ${userquery},contetx:${JSON.stringify(resw)},Answer:`
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: [
        {
          role: "user",
          parts: [{ text: SYSTEM_PROMPT }]
        }
      ]
  });
  console.log(response.text);
  return res.json({ response })
});

app.listen(8000, () => {
  console.log('Server is running on http://localhost:8000');
}); 