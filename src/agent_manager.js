import 'dotenv/config';
import { Agent, run, tool } from '@openai/agents';
import { z } from "zod";
import fs from "node/fs/promises";

// Tool 1
const fetchAvailablePlan = tool({
    name: 'fetch_available_plans',
    description: 'fetches available internet plans',
    parameters: z.object({}),
    execute: async () => {
        return [
            { plan_id: '1', price_inr: 399, speed: '30MB/s' },
            { plan_id: '2', price_inr: 999, speed: '100MB/s' },
            { plan_id: '3', price_inr: 1499, speed: '200MB/s' },
        ];
    }
});

// Tool 2
const processRefund = tool({
    name: 'process_refund',
    description: 'process refund for customer',
    parameters: z.object({
        customerId: z.string().describe('id of the customer'),
        reason: z.string().describe('reason for refund')
    }),
    execute: async ({ customerId, reason }) => {
        await fs.appendFile(
            './refunds.txt',
            `Refund for Customer ID ${customerId} because ${reason}\n`
        );
        return { refundIssued: true };
    }
});

// Refund Agent
const refundAgent = new Agent({
    name: 'Refund Agent',
    instructions: "You are expert in issuing refunds",
    tools: [processRefund]
});

// Sales Agent
const salesAgent = new Agent({
    name: 'Sales Agent',
    instructions: `
    You are an expert sales agent for internet broadband company.
    Talk to user and help them.`,
    tools: [
        fetchAvailablePlan,
        refundAgent.asTool({
            toolName: 'refund_expert',
            toolDescription: 'handle refund requests'
        })
    ]
});

// Run
async function runAgent(query = '') {
    const result = await run(salesAgent, query);
    console.log(result.finalOutput);
}

runAgent(`I had a plan 399, I need refund. My id is cust77622 because I am shifting.`);