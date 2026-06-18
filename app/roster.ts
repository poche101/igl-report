/**
 * Impact Group roster — leaders and the members assigned to them.
 *
 * This is the single source of truth for the "Leader's name" and
 * "Name of member" dropdowns on the report form. To add, remove, or
 * reassign people, edit this file only — no other file needs to change.
 *
 * Each leader's `members` list determines exactly what shows up in the
 * "Name of member" dropdown once that leader is selected.
 */

export interface Leader {
  name: string;
  members: string[];
}

export const ROSTER: Leader[] = [
  {
    name: "Bro Winner",
    members: [
      "Bro Gift Odje",
      "Bro Nelson Stanley Olise",
      "Sis Elvira Pius",
      "Sis Otoabasi Emmanuel",
      "Sis Felicia Attai",
      "Bro Miracle",
    ],
  },
  {
    name: "Deacon Efe",
    members: ["Bro Osayande Agbonkpolor"],
  },
  {
    name: "Bro David Isaac",
    members: ["Bro Peter Paul", "Bro Shola Akinrinde"],
  },
  {
    name: "Bro Tega",
    members: [
      "Bro Desmond Agbonkpolor",
      "Sis Nneka Goddy",
      "Sis Chinonye Nwokedi",
      "Sis Esther Bose",
      "Sis Deborah Osaretin",
      "Sis Oluchi",
      "Bro Benjamin",
    ],
  },
  {
    name: "Sis Precious",
    members: [
      "Sis Margeret Obasi",
      "Sis Kofoworola Kolawole",
      "Sis Precious Edwin",
      "Sis Deborah Obi",
      "Sis Kaetti Marian",
      "Sis Afoloyan",
      "Sis Ezinne",
      "Sis Mariam",
    ],
  },
  {
    name: "Sis Valerie",
    members: [
      "Sis Chidima Ogbonna",
      "Bro Dayosola Oladunjoye",
      "Bro Samuel Kari",
      "Sis Tope Hunga",
      "Sis Funanya Peters",
      "Sis Ogechi Abba",
    ],
  },
  {
    name: "Sis Ifeoma",
    members: [
      "Sis Gift Ibezim",
      "Sis Oma Queen Fregene",
      "Sis Bertha Okere",
      "Sis Sandra Eghiomon",
      "Sis Lauren Ediete",
      "Sis Nkem Ogbogu",
      "Bro Kesena Otuoniyo",
    ],
  },
];

export function getMembersForLeader(leaderName: string): string[] {
  const leader = ROSTER.find((l) => l.name === leaderName);
  return leader ? leader.members : [];
}
