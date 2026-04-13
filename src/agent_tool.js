import 'dotenv/config';
import { Agent, run, tool } from "@openai/agents";
import { z } from 'zod';
import axios from "axios";

const getWeatherResultSchema = z.object({
    city: z.string().describe("name of the city"),
    degree_c: z.number().describe("the degree celcius of the temp"),
    condition: z.string().optional().describe('conditon of the weather')
})

const getWeatherTool = tool({
    name: 'get_weather',
    description: 'returns the current weather information from given city',
    parameters: z.object({
        city: z.string().describe('name of the city')
    }),
    execute: async function ({ city }) {
        const url = `https://wttr.in/${city.toLocaleLowerCase()}?format=%C+%t`;
        const response = await axios.get(url, { responseType: 'text' });
        return `The weather of ${city} is ${response.data}`;
    }
})

const sdendEmailTool = tool({
    name: "Send Email",
    description: " this tool send an email",
    parameters: z.object({
        toEmail: z.string().describe("email address to"),
        subject: z.string().describe("subject"),
        body: z.string().describe("body  of email")
    }),
    execute: async function ({ body, subject, toEmail }) { }
})

const agent = new Agent({
    name: "Weather Agent",
    instructions: `
    You are an expart weather agent that helps user t tell weather report send me the email about the weather repot to me `,
    tools: [getWeatherTool, sdendEmailTool],
    outputType: getWeatherResultSchema
});

async function main(query = '') {
    const result = await run(agent, query);
    console.log("Result:", result.finalOutput);
}

main('What is the weather of Kolkata?');
