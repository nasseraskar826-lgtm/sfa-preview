// Everything the academy may want to change lives here.
const SFA = {
  review: true,                     // the feedback panel. Set to false when the site goes live.
  whatsapp: '96170470066',          // from the Google listing. Confirm it receives WhatsApp.
  // Age groups, youngest first. Fill in `days` and `time` when the academy confirms them,
  // for example days: 'Monday and Wednesday', time: '4:00 to 5:30 PM'. Empty ones show "to be added" in the preview only.
  groups: [
    { years: '2019–2020', days: '', time: '' },
    { years: '2017–2018', days: '', time: '' },
    { years: '2015', days: '', time: '' },
    { years: '2014', days: '', time: '' },
    { years: '2012–2013', days: '', time: '' },
    { years: 'Older', days: '', time: '' }
  ],
  camp: { name: 'Christmas Camp', days: ['2026-12-26', '2026-12-29', '2026-12-31', '2027-01-02', '2027-01-04', '2027-01-05'],
    over: { title: 'Holiday camps', text: 'The Christmas Camp is finished. Send us a message and we will tell you the next dates.', button: 'Ask for the next dates' } },
  sessions: ['Group', 'Private', 'Christmas Camp'],
  faq: [
    ['Which group will my child join?', 'Groups go by birth year, and each group trains on its own. If your child’s year is not on the list, send us a message.'],
    ['Do girls and boys train together?', 'Yes. Girls play in the same groups as the boys.'],
    ['What if they have never played?', 'Then start with a trial. The whole idea here is that talent gets built.'],
    ['Where do you train?', 'At the SFA Field in Loueizeh.']
  ],
  feedback: {
    parts: ['First screen and the ball', 'Age groups on the steps', 'The photo that turns to colour', 'Group and private sessions', 'Christmas Camp', 'Coach Bilal', 'Name and number on the shirt', 'The shot at goal', 'Trial form', 'Colours and lettering'],
    asks: ['Are the age groups right? Which group takes children born in 2016?', 'Training days and times for each group', 'Prices, if you want them on the site', 'Is the first trial free?', 'Does 70 470 066 receive WhatsApp messages?', 'Do the parents agree to the photos we used?', 'Anything missing or wrong?']
  }
};
