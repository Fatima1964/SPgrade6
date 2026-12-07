const storyElements = {
  "explanations": [
    {
      "topic": "Characters",
      "title": "Who takes part?",
      "idea": "A character is a person or an animal in a story. Look for a name, then find what the character does.",
      "label": "Two people, two jobs",
      "example": "Lina spots the lantern. Her uncle lights it. Lina holds it up. Both people help the boat.",
      "ask": "If you underline the people in the first sentence, which words do you mark?",
      "answer": "Lina and her uncle. The lighthouse is a place.",
      "scene": "people",
      "alt": "Lina and her uncle on the lighthouse stairs."
    },
    {
      "topic": "Setting",
      "title": "Where and when does it happen?",
      "idea": "The setting gives the place and the time. Look for a clue for each one.",
      "label": "Read the first line",
      "example": "“At dusk, Lina climbed the lighthouse stairs with her uncle.” The lighthouse tells us where. Dusk means evening, when the sky starts to grow dark.",
      "ask": "Why would a light matter more at dusk than at noon?",
      "answer": "There is less daylight at dusk, so a light helps the people on the boat see where to go.",
      "scene": "place",
      "alt": "The lighthouse and the harbor entrance at dusk."
    },
    {
      "topic": "Character goal",
      "title": "What does Lina want?",
      "idea": "A goal is what a character wants to happen. Sometimes the writer shows the goal through actions.",
      "label": "Follow Lina’s hands",
      "example": "Lina spots a lantern and holds it high beside the window. From those actions, we work out her goal: she wants the boat to find a safe way in.",
      "ask": "Finish this thought: Lina holds the lantern high so the crew will ____.",
      "answer": "See the light and steer toward the safe opening. Accept similar wording."
    },
    {
      "topic": "Conflict",
      "title": "What stands in the way?",
      "idea": "The conflict is the main problem. Ask what might go wrong for the character or someone they want to help.",
      "label": "Put two clues together",
      "example": "The main light goes dark. The boat is heading for the rocks. Together, these clues show the danger: the crew might hit the rocks.",
      "ask": "If the boat were already safe in the harbor, would the broken light create the same danger? Why?",
      "answer": "No. The boat would already be past the rocks.",
      "scene": "danger",
      "alt": "A fishing boat near jagged rocks below the dark lighthouse."
    },
    {
      "topic": "Plot",
      "title": "Which events belong in the retelling?",
      "idea": "The plot is the chain of important events. Retell the events in the order they happen.",
      "label": "Trace the boat’s journey",
      "example": "First, the main light goes out.\nNext, Lina and her uncle use a lantern.\nFinally, the boat turns toward the opening.",
      "ask": "Which event belongs between the light going out and the boat turning?",
      "answer": "Her uncle lights the lantern and Lina holds it up."
    },
    {
      "topic": "Turning point",
      "title": "Which action changes what happens next?",
      "idea": "A turning point is the moment the story changes direction. Look for the action that gives the characters a way to solve the problem.",
      "label": "Watch the lantern",
      "example": "The lantern is lit, but the crew still needs to see it. Lina holds it high beside the window. Now the crew has a light to steer by.",
      "ask": "Why does it matter where Lina holds the lantern?",
      "answer": "At the window, the crew can see its light from the water.",
      "scene": "signal",
      "alt": "Lina holds a lit lantern at the window while the boat changes course."
    },
    {
      "topic": "Resolution",
      "title": "How do we know the danger has passed?",
      "idea": "The resolution tells how the main problem ends. Look for a change you can point to in the text.",
      "label": "Compare the boat’s direction",
      "example": "Earlier, the boat was heading for the rocks. At the end, it turns toward the safe opening. Its new direction shows the lantern helped.",
      "ask": "Which words in the final sentence show the boat is moving away from danger?",
      "answer": "“turned toward the safe opening.” Accept a longer quotation containing these words."
    },
    {
      "topic": "Theme",
      "title": "What does the story show about teamwork?",
      "idea": "A theme is an idea about life that a story shows. Use a choice and its result to explain the idea.",
      "label": "Build an idea from the ending",
      "example": "Her uncle lights the lantern. Lina holds it where the crew will see it. Together they help the boat. One theme is that people solve problems by working together.",
      "ask": "Which two actions support the teamwork theme?",
      "answer": "The uncle lights the lantern. Lina holds it high beside the window. Each person’s part matters."
    }
  ],
  "quiz": {
    "title": "The loose wheel",
    "direction": "Read the new story. Answer each question in a few words.",
    "passage": "After lunch in the schoolyard, Mariam pushed a cart of books toward the library. A wheel fell off. Her friend Samir held the cart steady while Mariam fitted the wheel back on. They rolled the books through the library door.",
    "questions": [
      {
        "q": "Who are the two characters?",
        "a": "Mariam and Samir."
      },
      {
        "q": "Where and when does the story begin?",
        "a": "In the schoolyard, after lunch."
      },
      {
        "q": "What problem stops Mariam?",
        "a": "A wheel falls off the book cart."
      },
      {
        "q": "How do the friends solve the problem?",
        "a": "Samir holds the cart steady while Mariam puts the wheel back on."
      }
    ]
  }
};

export function getExpansion(id) {
  return Number(id) === 1 ? storyElements : undefined;
}
export function slideCount(id) {
  const expansion = getExpansion(id);
  return expansion ? 6 + expansion.explanations.length + 1 : 6;
}
export function exitIndex(id) {
  return 5 + (getExpansion(id)?.explanations.length ?? 0);
}
