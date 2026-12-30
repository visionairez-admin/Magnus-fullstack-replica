export const MULTIPLE_TABS = [
  {
    id: 'plan-to-succeed',
    label: 'Plan to Succeed',
    description:
      'Congratulations, you are in the best place to learn the technologies for JOB. Please strictly follow the plan for the first 45 days to see unbelievable results. Unlearning is the key to learning new technologies quickly and preparing for a job in less than 100 days.',
    inputs: [
      { id: 'planInput1', name: 'planInput1', placeholder: 'Enter your note for field 1', label: 'Field 1' },
      { id: 'planInput2', name: 'planInput2', placeholder: 'Enter your note for field 2', label: 'Field 2' },
    ],
  },
  {
    id: 'unlearning',
    label: 'UnLearning',
    description:
      'Unlearning is the process of letting go of outdated knowledge, misconceptions, and ineffective learning habits. Removing what no longer works creates room to understand modern technologies and practical software development concepts accurately.',
    inputs: [
      { id: 'unlearningInput1', name: 'unlearningInput1', placeholder: 'Enter your note for field 1', label: 'Field 1' },
      { id: 'unlearningInput2', name: 'unlearningInput2', placeholder: 'Enter your note for field 2', label: 'Field 2' },
    ],
  },
  {
    id: 'ways-of-unlearning',
    label: 'Ways of Unlearning',
    description:
      'Effective ways of unlearning include questioning existing knowledge, discussing assumptions with competent people, and practicing critical and creative thinking. Challenging what you think you know helps you adapt faster and solve real-world problems with clarity.',
    inputs: [
      { id: 'waysInput1', name: 'waysInput1', placeholder: 'Enter your note for field 1', label: 'Field 1' },
      { id: 'waysInput2', name: 'waysInput2', placeholder: 'Enter your note for field 2', label: 'Field 2' },
    ],
  },
];

export function createInitialTabValues() {
  const initialValues = {};
  for (const tab of MULTIPLE_TABS) {
    for (const input of tab.inputs) {
      initialValues[input.id] = '';
    }
  }
  return initialValues;
}

