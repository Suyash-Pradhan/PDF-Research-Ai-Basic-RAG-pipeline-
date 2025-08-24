import { Worker } from 'bullmq';
import { OpenAIEmbeddings } from "@langchain/openai";
import { QdrantVectorStore } from "@langchain/qdrant";
import { QdrantClient } from "@qdrant/js-client-rest";
import { Document } from "@langchain/core/documents";
import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import { RecursiveCharacterTextSplitter } from "langchain/text_splitter";
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import 'dotenv/config';

const worker = new Worker('file_uplode', async job => {
    try {
        console.log('jobs', job.data);
        const data = JSON.parse(job.data);
        console.log('Parsed data:', data);


        const loader = new PDFLoader(data.path);
        const docs = await loader.load();

        // const splitter = new RecursiveCharacterTextSplitter({
        //     chunkSize: 1000,   // bigger chunk
        //     chunkOverlap: 200, // overlap for context
        // });
        // const docs = await splitter.splitDocuments(rawdocs);

        const client = new QdrantClient({ url: 'http://localhost:6333' });
        const embeddings = new GoogleGenerativeAIEmbeddings({
            model: 'models/embedding-001',
            apiKey: process.env.Gemini_KEY,
        });

        // const embeddings = new OpenAIEmbeddings({
        //     model: "text-embedding-3-small",
        //     apiKey: ''
        // });
        console.log('Embeddings created successfully');


        const vectorStore = await QdrantVectorStore.fromExistingCollection(embeddings, {
            url: 'http://localhost:6333/',
            collectionName: "pdf_docs",
        });
        await vectorStore.addDocuments(docs);


        // const embeddings = new OpenAIEmbeddings({
        //     apiKey: 
        // });
        // const vectorStore = await QdrantVectorStore.fromDocuments(docs, embeddings, {
        //     client,
        //     collectionName: "pdf_docs",
        // });

        console.log('docs', docs);
    } catch (error) {
        console.error('Worker error:', error);
        throw error;
    }
}, {
    concurrency: 100, connection: {
        host: 'localhost',
        port: 6379
    }
});