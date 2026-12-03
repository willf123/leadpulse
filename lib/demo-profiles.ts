import { ScrapedLead } from "./types";

/** Sample profiles for demo mode only (no APIFY_API_TOKEN). These are not real people. */
export const DEMO_INDUSTRY_PROFILES: Record<
  string,
  {
    firstName: string;
    lastName: string;
    title: string;
    company: string;
    domain: string;
    industry: string;
    location: string;
    companySize: ScrapedLead["companySize"];
  }[]
> = {
  hvac: [
    {
      firstName: "Garrett",
      lastName: "Hollingsworth",
      title: "Owner & President",
      company: "Summit Air & Mechanical",
      domain: "summitairmech.com",
      industry: "HVAC & Mechanical",
      location: "Dallas, TX",
      companySize: "51-200",
    },
    {
      firstName: "Brenda",
      lastName: "Castellanos",
      title: "VP of Operations",
      company: "DesertPeak Climate Systems",
      domain: "desertpeakclimate.com",
      industry: "HVAC & Mechanical",
      location: "Phoenix, AZ",
      companySize: "201-500",
    },
    {
      firstName: "Trevor",
      lastName: "Kowalski",
      title: "General Manager",
      company: "Great Lakes Heating & Cooling",
      domain: "greatlakeshvac.co",
      industry: "HVAC & Mechanical",
      location: "Columbus, OH",
      companySize: "51-200",
    },
    {
      firstName: "Monica",
      lastName: "Delgado",
      title: "Director of Commercial Service",
      company: "BlueRidge Thermal Group",
      domain: "blueridgethermal.com",
      industry: "HVAC & Mechanical",
      location: "Charlotte, NC",
      companySize: "201-500",
    },
    {
      firstName: "Derek",
      lastName: "Halvorsen",
      title: "Managing Partner",
      company: "TwinCities Comfort Co",
      domain: "twincitiescomfort.com",
      industry: "HVAC & Mechanical",
      location: "Minneapolis, MN",
      companySize: "11-50",
    },
  ],
};

