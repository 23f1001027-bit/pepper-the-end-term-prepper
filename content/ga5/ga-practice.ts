import { fromTheGA } from "../ga-make";

/** Week 5: the ideas the GA and projects add. AI-generated for self-practice, NOT official. */
export const gaPractice = fromTheGA(5, [
  ["Do models agree?", "model-agreement", "Two embedding models return **the same top 3** for all of your 20 test questions. What can you safely say?",
    ["For questions like these, swapping them would change little"], ["Both give the right answers", "Their vectors can be mixed in one index from now on", "One of them must be broken"],
    "They agree, but agreement doesn't show that either is right. And vectors from different models can't be mixed, even if the rankings look alike.", "embedding-agreement"],
  ["Tracking", "object-tracking", "A tracker follows a player on a field. After she runs past a teammate, it follows the **teammate** instead. What could reduce this? Pick all that apply.",
    ["Look at more frames per second", "Use her speed and direction to predict where she'll be next"], ["Save the video as a smaller file", "Always pick whoever is closest to the centre", "Look at every tenth frame"],
    "Smaller steps and a sense of motion both help to tell the two apart. Skipping frames makes the jump, and the mix-up, bigger.", "ball-tracker"],
  ["Action gate", "action-gate", "An agent's job: **“Find three cheap flights and send me the list.”** It now wants to **buy** the cheapest one before the price goes up. What should the gate do?",
    ["Stop it, because buying was never part of the job"], ["Allow it, because it saves money", "Allow it, because the flight is on the list it was asked to make", "Allow it if the agent sounds confident"],
    "Helpful isn't the same as allowed. The job was to **find** flights. Buying one needs a new yes from a person.", "safety-router"],
  ["Forecast ranges", "forecast-ranges", "You gave 20 forecasts, each with a range you were “80% sure” of. The real number landed inside **9** of them. What does that tell you?",
    ["Your ranges are too narrow"], ["Your ranges are too wide", "80% is always the wrong level", "You were unlucky, so change nothing"],
    "About 16 of 20 should have landed inside. 9 is far fewer, so you were surer than you should have been."],
  ["Honest splits", "honest-splits", "You have 20 photos each of 30 people and want to know whether a smile detector works on **strangers**. How should you split them?",
    ["Put all the photos of 6 people in the test, and train on the other 24 people"], ["Shuffle all 600 photos and hold back 120", "Train on 16 photos of every person, and test on the 4 that are left for each of them", "Test on the photos you trained on"],
    "Only the first one tests it on people it has never met. In the others, every face in the test already turned up in training."],
]);
