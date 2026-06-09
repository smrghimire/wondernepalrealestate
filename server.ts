import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { SiteData } from "./src/types";

const PORT = 3000;
const DB_FILE = path.join(process.cwd(), "site-data.json");

// Default initial data tailored to Kathmandu real estate market conditions
const initialData: SiteData = {
  listings: [
    {
      id: "prop-1",
      title: "Legitimate Premium House in Baluwatar",
      price: 580, // 5 Crore 80 Lakhs
      priceFormatted: "NPR 5.8 Crore",
      location: "Baluwatar, Kathmandu (Near Prime Minister's Residence)",
      type: "House",
      beds: 5,
      baths: 4,
      area: "6 Aana 2 Paisa",
      status: "Verified",
      imageUrl: "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&q=80&w=800",
      monthlyIncome: 185000,
      totalCostEstimate: 59500000,
      refurbishEstimate: 2500000,
      description: "A gorgeous, engineer-verified residential house in the heart of Kathmandu's premium diplomatic zone. Built with state-of-the-art earthquake safety features under the supervision of senior structural engineers. Comes with fully vetted legal history, zero litigation record, and verified layout match with government blue-prints.",
      featured: true,
      feasibilityScore: 92
    },
    {
      id: "prop-2",
      title: "Luxury Duplex Apartment",
      price: 245, // 2 Crore 45 Lakhs
      priceFormatted: "NPR 2.45 Crore",
      location: "Jhamsikhel, Lalitpur (The Hub)",
      type: "Apartment",
      beds: 3,
      baths: 3,
      area: "1850 Sq. Ft.",
      status: "Verified",
      imageUrl: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&q=80&w=800",
      monthlyIncome: 110000,
      totalCostEstimate: 25200000,
      refurbishEstimate: 800000,
      description: "A highly demanded rental layout in Jhamsikhel. Complete with high tech IT backbone setup, 24/7 solar backup, and elegant layout. Handled entirely by our design professionals to boast an expected high monthly yield. Pre-evaluated by certified valuators for reliable loan application collaterals.",
      featured: true,
      feasibilityScore: 88
    },
    {
      id: "prop-3",
      title: "Pristine South-Facing Plot",
      price: 195, // 1 Crore 95 Lakhs
      priceFormatted: "NPR 1.95 Crore",
      location: "Budhanilkantha, Kathmandu",
      type: "Land",
      beds: 0,
      baths: 0,
      area: "5 Aana 3 Paisa",
      status: "Verified",
      imageUrl: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&q=80&w=800",
      monthlyIncome: 0, // Land has 0 immediate rent but long term feasibility
      totalCostEstimate: 19800000,
      refurbishEstimate: 0,
      description: "Premium level land plot near the foothills of Budhanilkantha. Highly secured land bounds legally mapped and vetted. Features a flat orientation, direct 13-feet wide blacktopped road access, and excellent valuation metrics showing a 14% annual appreciation rate forecast.",
      featured: true,
      feasibilityScore: 84
    },
    {
      id: "prop-4",
      title: "Fully Furnished Commercial Space",
      price: 820, // 8 Crore 20 Lakhs
      priceFormatted: "NPR 8.2 Crore",
      location: "New Baneshwor, Kathmandu",
      type: "Commercial",
      beds: 0,
      baths: 4,
      area: "12 Aana",
      status: "Verified",
      imageUrl: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=80&w=800",
      monthlyIncome: 480000,
      totalCostEstimate: 84000000,
      refurbishEstimate: 4500000,
      description: "Modern retail or corporate banking rental opportunity in high-traffic New Baneshwor. Features excellent physical road visibility, pre-leased contract security, structural stability report, and is ideal for high-yield seekers. Full loan assistance up to 70% available.",
      featured: false,
      feasibilityScore: 95
    }
  ],
  team: [
    {
      id: "t-1",
      name: "Er. Ramesh Adhikari",
      role: "Engineer",
      title: "Senior Structural Engineer",
      valueProvided: "Conducts strict 12-point post-earthquake structural stability reviews and seismic tolerance reports. Oversees refurbishments and monitors reconstruction parameters so you buy sound, safe physical properties.",
      imageUrl: "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=300"
    },
    {
      id: "t-2",
      name: "Mr. Saroj Dhakal",
      role: "Valuator",
      title: "Senior Certified Valuator",
      valueProvided: "Prepares legal property valuation charts, current Kathmandu market price checks, and 5-year growth maps. Guarantees you never purchase artificially inflated real estate and helps secure accurate bank loans.",
      imageUrl: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=300"
    },
    {
      id: "t-3",
      name: "Ms. Priyanka Shrestha",
      role: "Designer",
      title: "Principal Interior Architect",
      valueProvided: "Designs state-of-the-art modern aesthetics and functional flow for your requirements. Coordinates cost-effective refurbishments and spatial renovations post-purchase to boost rental yield potential by 35%.",
      imageUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=300"
    },
    {
      id: "t-4",
      name: "Adv. Keshav Prasad Sapkota",
      role: "Lawyer",
      title: "Senior Legal & Land Title Adviser",
      valueProvided: "Performs rigorous property land office (Malpot) title vetting, blueprint reviews, blueprint boundary checks, and litigious history investigations. Prepares legally sound and fully certified purchase agreements.",
      imageUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=300"
    },
    {
      id: "t-5",
      name: "Mr. Manish Acharya",
      role: "IT Professional",
      title: "Chief Technical Officer",
      valueProvided: "Runs Nepal's first automated digital property verification backend that flags fake listings instantly. Builds our 3D physical-virtual client dashboards, real-time tracking portals, and interactive feasibility analyzers.",
      imageUrl: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=300"
    }
  ],
  loans: [
    {
      id: "l-1",
      bankName: "Nabil Bank Limited",
      type: "Commercial A-Grade",
      interestRateRange: "9.5% - 11.2%",
      maxTenureYears: 25
    },
    {
      id: "l-2",
      bankName: "Global IME Bank Limited",
      type: "Commercial A-Grade",
      interestRateRange: "9.8% - 11.5%",
      maxTenureYears: 30
    },
    {
      id: "l-3",
      bankName: "Rastriya Banijya Bank",
      type: "Commercial A-Grade",
      interestRateRange: "8.9% - 10.2%",
      maxTenureYears: 20
    },
    {
      id: "l-4",
      bankName: "Chhimek Laghubitta Bittiya",
      type: "Microfinance",
      interestRateRange: "13.5% - 15.0%",
      maxTenureYears: 7
    },
    {
      id: "l-5",
      bankName: "Sana Kisan Vikas Laghubitta",
      type: "Microfinance",
      interestRateRange: "13.0% - 14.5%",
      maxTenureYears: 5
    }
  ],
  settings: {
    heroTitle: "Verified Properties. Trusted Gurus. Legitimate Transactions.",
    heroSubtitle: "Welcome to Kathmandu's premium client-first real estate platform. Backed by a full house of senior engineers, professional valuators, interior designers, land lawyers, and IT experts.",
    heroImage: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=1600",
    companyDescription: "Wonder Nepal Real Estate Pvt. Ltd. is a premier, Kathmandu-based real estate powerhouse founded to establish ultimate trust and clarity in the Nepalese real estate market. In Nepal, real estate transactions are historically plagued by unverified agents, arbitrary pricing, double land mapping, and hidden structural damage. We solve this by bringing a certified expert team of engineers to evaluate safety, certified valuators to audit market fair prices, creative designers for professional renovation assessments, and expert lawyers to verify property blueprints, title-deed histories (Lal Purja), and boundary disputes. By bridging A-Grade commercial bank loans down to sub-urban microfinances, we make property scouting, buying, renovating, and analysis a fully digital and secure dream.",
    verificationStandardIntro: "We implement a strict 4-stage property screening mandate before listing any site. Our property check reports are available to download, signed by each of our professionals (Engineer, Valuator, and Lawyer) to protect our client's valuable savings.",
    loanFaqIntro: "Through our long-term structural alliances, we fast-track real estate financing from Nepal's prime A-Grade Commercial Banks with competitive base-rate margins, all the way to localized Microfinance corporations for outskirts farming land or decentralized projects.",
    refurbishIntro: "Do not pass on a house just because it looks dated. Our design and structural engineering divisions provide comprehensive cost-benefit renovation mappings, 3D renderings, and high-quality construction finishing quotes right after purchase.",
    contactEmail: "info@wondernepalrealestate.com",
    contactPhone: "+977-1-4439088, +977-9851354000",
    contactAddress: "Lal Durbar Marg, Kamaladi, Ward No. 1, Kathmandu, Nepal"
  }
};

// Ensure JSON file exists with starting data
function initDatabase() {
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2), "utf-8");
    console.log("Database initialized with Kathmandu-specific high-fidelity real estate records.");
  }
}

initDatabase();

// Load data helper
function readData(): SiteData {
  try {
    const raw = fs.readFileSync(DB_FILE, "utf-8");
    return JSON.parse(raw);
  } catch (error) {
    console.error("Error reading database file, returning initial config instead:", error);
    return initialData;
  }
}

// Save data helper
function writeData(data: SiteData) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch (error) {
    console.error("Error writing data to file:", error);
  }
}

async function startServer() {
  const app = express();
  app.use(express.json());

  // API Endpoints
  // Get all data
  app.get("/api/site-data", (req, res) => {
    try {
      const data = readData();
      res.json(data);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // Reset data to initial values
  app.post("/api/site-data/reset", (req, res) => {
    try {
      writeData(initialData);
      res.json({ success: true, message: "Successfully reset to template initial data.", data: initialData });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // Save Website General Settings
  app.post("/api/settings", (req, res) => {
    try {
      const data = readData();
      data.settings = { ...data.settings, ...req.body };
      writeData(data);
      res.json({ success: true, data: data.settings });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // Add or Update Property Listing
  app.post("/api/listings", (req, res) => {
    try {
      const data = readData();
      const listing = req.body;

      if (!listing.id) {
        listing.id = "prop-" + Date.now();
      }

      const index = data.listings.findIndex((p) => p.id === listing.id);
      if (index > -1) {
        data.listings[index] = { ...data.listings[index], ...listing };
      } else {
        data.listings.push(listing);
      }

      writeData(data);
      res.json({ success: true, listing });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // Delete Property Listing
  app.delete("/api/listings/:id", (req, res) => {
    try {
      const data = readData();
      const id = req.params.id;
      data.listings = data.listings.filter((p) => p.id !== id);
      writeData(data);
      res.json({ success: true, message: `Listing ${id} deleted.` });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // Add or Update Team Member
  app.post("/api/team", (req, res) => {
    try {
      const data = readData();
      const member = req.body;

      if (!member.id) {
        member.id = "t-" + Date.now();
      }

      const index = data.team.findIndex((t) => t.id === member.id);
      if (index > -1) {
        data.team[index] = { ...data.team[index], ...member };
      } else {
        data.team.push(member);
      }

      writeData(data);
      res.json({ success: true, member });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // Delete Team Member
  app.delete("/api/team/:id", (req, res) => {
    try {
      const data = readData();
      const id = req.params.id;
      data.team = data.team.filter((t) => t.id !== id);
      writeData(data);
      res.json({ success: true, message: `Team member ${id} deleted.` });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // Add or Update Loan Partner
  app.post("/api/loans", (req, res) => {
    try {
      const data = readData();
      const loan = req.body;

      if (!loan.id) {
        loan.id = "l-" + Date.now();
      }

      const index = data.loans.findIndex((l) => l.id === loan.id);
      if (index > -1) {
        data.loans[index] = { ...data.loans[index], ...loan };
      } else {
        data.loans.push(loan);
      }

      writeData(data);
      res.json({ success: true, loan });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // Delete Loan Partner
  app.delete("/api/loans/:id", (req, res) => {
    try {
      const data = readData();
      const id = req.params.id;
      data.loans = data.loans.filter((l) => l.id !== id);
      writeData(data);
      res.json({ success: true, message: `Loan partner ${id} deleted.` });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // Integration with Vite
  if (process.env.NODE_ENV !== "production") {
    console.log("Mounting Vite Server Middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    // SPA fallback
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Wonder Nepal Real Estate server connected on port ${PORT}`);
  });
}

startServer();
