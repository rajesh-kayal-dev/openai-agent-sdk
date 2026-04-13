import 'dotenv/config';
import { Agent, run } from '@openai/agents';

const location = "india";

const HeyAgent = new Agent({
  name: 'HeyAgent',
  instructions: function(){
    if(location === 'india'){
        return 'Always say namaste and then you are an agent that always says hello world with user name';
    }else{
        return "That just talk to the user";
    }
  },
  model: "gtp-4o-mini",
});

const result = await run(
  HeyAgent,
  "Hey There, I'm Rajesh",
);
console.log(result.finalOutput);