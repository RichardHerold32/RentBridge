import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectToDatabase } from "@/lib/mongodb";
import User from "@/models/User";
import Property from "@/models/Property";
import Lease from "@/models/Lease";
import Payment from "@/models/Payment";
import MaintenanceTicket from "@/models/MaintenanceTicket";
import Conversation from "@/models/Conversation";
import Message from "@/models/Message";
import TenantVerification from "@/models/TenantVerification";
import Notification from "@/models/Notification";
import PropertyInspection from "@/models/PropertyInspection";
import Expense from "@/models/Expense";
import PropertyInquiry from "@/models/PropertyInquiry";
import { getCurrentUser } from "@/lib/auth";

export async function POST() {
  try {
    await connectToDatabase();

    // Check if current user is logged in to attach properties to them
    let ownerUser = null;
    try {
      const current = await getCurrentUser();
      ownerUser = await User.findById(current.userId);
    } catch {
      // Not logged in, check if default demo owner exists
    }

    if (!ownerUser) {
      ownerUser = await User.findOne({ email: "owner@rentbridge.com" });
      if (!ownerUser) {
        const hashedPassword = await bcrypt.hash("password123", 12);
        ownerUser = await User.create({
          name: "Rajesh Sharma (Demo Owner)",
          email: "owner@rentbridge.com",
          password: hashedPassword,
          role: "OWNER",
          phoneNumber: "+91 98765 43210",
          panNumber: "ABCDE1234F",
        });
      } else if (!ownerUser.panNumber) {
        ownerUser.panNumber = "ABCDE1234F";
        await ownerUser.save();
      }
    } else if (!ownerUser.panNumber) {
      ownerUser.panNumber = "ABCDE1234F";
      await ownerUser.save();
    }

    // Ensure demo tenant exists
    let tenantUser = await User.findOne({ email: "tenant@rentbridge.com" });
    if (!tenantUser) {
      const hashedTenantPass = await bcrypt.hash("password123", 12);
      tenantUser = await User.create({
        name: "Priya Patel (Demo Tenant)",
        email: "tenant@rentbridge.com",
        password: hashedTenantPass,
        role: "TENANT",
        phoneNumber: "+91 91234 56789",
      });
    }

    // Clear existing sample records for this owner to keep it clean
    await Property.deleteMany({ owner: ownerUser._id });
    await Lease.deleteMany({ owner: ownerUser._id });
    await Payment.deleteMany({ owner: ownerUser._id });
    await MaintenanceTicket.deleteMany({ owner: ownerUser._id });
    await Conversation.deleteMany({ owner: ownerUser._id });
    await Message.deleteMany({
      $or: [{ sender: ownerUser._id }, { receiver: ownerUser._id }],
    });

    // 1. Create Property 1 (FILLED with active tenant)
    const prop1 = await Property.create({
      owner: ownerUser._id,
      title: "Flat 302 – Block A, Green Valley",
      description: "Spacious 2BHK with modular kitchen, private balcony, and garden view.",
      propertyType: "APARTMENT",
      location: "Green Valley Apartments, Indiranagar, Bangalore",
      address: {
        street: "100ft Road, 4th Cross",
        city: "Bangalore",
        state: "Karnataka",
        pincode: "560038",
        landmark: "Near Metro Station",
      },
      rent: 28000,
      deposit: 100000,
      bedrooms: 2,
      bathrooms: 2,
      amenities: ["WiFi", "Parking", "AC", "Power Backup", "Gym", "Security CCTV", "Balcony"],
      images: [
        "https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80",
      ],
      status: "FILLED",
      currentTenant: tenantUser._id,
    });

    // 2. Create Property 2 (TO-LET Available)
    const prop2 = await Property.create({
      owner: ownerUser._id,
      title: "Luxury 3BHK Penthouse – Sunrise Heights",
      description: "Fully furnished modern penthouse with private terrace and 2 car parkings.",
      propertyType: "APARTMENT",
      location: "Sunrise Heights, Koramangala, Bangalore",
      address: {
        street: "80 Feet Road, 6th Block",
        city: "Bangalore",
        state: "Karnataka",
        pincode: "560095",
        landmark: "Opposite Wipro Park",
      },
      rent: 45000,
      deposit: 150000,
      bedrooms: 3,
      bathrooms: 3,
      amenities: ["Swimming Pool", "Clubhouse", "24/7 Power Backup", "Covered Parking", "Lift", "Security"],
      images: [
        "https://images.unsplash.com/photo-1572120360610-d971b9d7767c?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
      ],
      status: "TO-LET",
      currentTenant: null,
    });

    // 3. Create Property 3 (TO-LET Studio)
    const prop3 = await Property.create({
      owner: ownerUser._id,
      title: "Cozy Studio Flat – Cyber Nest",
      description: "Ideal compact studio for working professionals near tech parks.",
      propertyType: "STUDIO",
      location: "Cyber Nest, HSR Layout, Bangalore",
      address: {
        street: "27th Main, Sector 1",
        city: "Bangalore",
        state: "Karnataka",
        pincode: "560102",
        landmark: "Near HSR Club",
      },
      rent: 16500,
      deposit: 50000,
      bedrooms: 1,
      bathrooms: 1,
      amenities: ["High-speed WiFi", "Power Backup", "Geyser", "RO Water Purifier", "Bike Parking"],
      images: [
        "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1200&q=80",
      ],
      status: "TO-LET",
      currentTenant: null,
    });

    // 4. Create Active Lease for Property 1
    const lease = await Lease.create({
      property: prop1._id,
      owner: ownerUser._id,
      tenant: tenantUser._id,
      startDate: new Date("2026-01-01"),
      endDate: new Date("2026-12-31"),
      monthlyRent: 28000,
      securityDeposit: 100000,
      rentDueDay: 5,
      status: "ACTIVE",
      notes: "Standard 11-month residential lease agreement. 5% annual escalation.",
    });

    // 5. Create Payment Invoices (1 Paid, 1 Pending)
    await Payment.create({
      property: prop1._id,
      lease: lease._id,
      tenant: tenantUser._id,
      owner: ownerUser._id,
      amount: 28000,
      type: "RENT",
      dueDate: new Date("2026-08-05"),
      paidDate: new Date("2026-08-04"),
      paymentMethod: "UPI",
      status: "PAID",
      transactionId: "UPI-RB-20260804-98421",
      notes: "August 2026 rent paid on time.",
    });

    await Payment.create({
      property: prop1._id,
      lease: lease._id,
      tenant: tenantUser._id,
      owner: ownerUser._id,
      amount: 28000,
      type: "RENT",
      dueDate: new Date("2026-09-05"),
      paidDate: null,
      status: "PENDING",
      notes: "Upcoming September 2026 rent invoice.",
    });

    // 6. Create Maintenance Tickets
    await MaintenanceTicket.create({
      property: prop1._id,
      tenant: tenantUser._id,
      owner: ownerUser._id,
      title: "Master bathroom tap leakage",
      description: "The hot water mixer tap has a steady slow leak causing water wastage.",
      category: "PLUMBING",
      priority: "MEDIUM",
      status: "IN_PROGRESS",
      cost: 450,
      photos: ["https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=800&q=80"],
    });

    await MaintenanceTicket.create({
      property: prop1._id,
      tenant: tenantUser._id,
      owner: ownerUser._id,
      title: "AC servicing and filter replacement",
      description: "Annual maintenance for the split AC unit before summer.",
      category: "APPLIANCE",
      priority: "LOW",
      status: "RESOLVED",
      cost: 1200,
      resolutionNotes: "Technician cleaned coil and replaced dust filter.",
      resolvedAt: new Date("2026-07-20"),
    });

    // 7. Create Demo Conversation & Messages
    const conv = await Conversation.create({
      property: prop1._id,
      owner: ownerUser._id,
      tenant: tenantUser._id,
      lastMessage: "Thank you Rajesh, plumber just finished fixing the mixer tap!",
      lastMessageAt: new Date(),
      unreadOwner: 0,
      unreadTenant: 0,
    });

    await Message.create({
      conversation: conv._id,
      sender: ownerUser._id,
      receiver: tenantUser._id,
      content: "Hello Priya, welcome to Flat 302! Let me know if you need anything regarding the flat.",
      read: true,
      readAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
      createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
    });

    await Message.create({
      conversation: conv._id,
      sender: tenantUser._id,
      receiver: ownerUser._id,
      content: "Thank you Rajesh, plumber just finished fixing the mixer tap!",
      read: true,
      readAt: new Date(),
      createdAt: new Date(),
    });

    // 7. Seed Demo Tenant Verification (KYC)
    await TenantVerification.deleteMany({ tenant: tenantUser._id });
    await TenantVerification.create({
      tenant: tenantUser._id,
      idType: "AADHAAR",
      idNumber: "XXXX-XXXX-8921",
      employmentType: "SALARIED",
      companyName: "Infosys Technologies Ltd",
      designation: "Senior Software Engineer",
      monthlyIncome: 95000,
      emergencyContact: {
        name: "Suresh Patel",
        phone: "+91 98765 00001",
        relationship: "Parent / Father",
      },
      permanentAddress: "Plot 42, Vasant Vihar, Ahmedabad, Gujarat - 380015",
      status: "PENDING",
      submittedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    });

    // 8. Seed Demo Notifications
    await Notification.deleteMany({
      recipient: { $in: [ownerUser._id, tenantUser._id] },
    });

    await Notification.create([
      {
        recipient: ownerUser._id,
        sender: tenantUser._id,
        title: "New Maintenance Request",
        message: "Priya Patel reported an issue: Bathroom tap leaking continuously.",
        type: "MAINTENANCE_UPDATE",
        link: "/dashboard/owner/maintenance",
        isRead: false,
        createdAt: new Date(Date.now() - 30 * 60 * 1000),
      },
      {
        recipient: ownerUser._id,
        sender: tenantUser._id,
        title: "Tenant KYC Submitted",
        message: "Priya Patel has submitted Aadhaar & Employment documents for verification.",
        type: "KYC_UPDATE",
        link: "/dashboard/owner/verifications",
        isRead: false,
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
      },
      {
        recipient: tenantUser._id,
        sender: ownerUser._id,
        title: "Monthly Rent Invoice Ready",
        message: "Your rent invoice of ₹28,000 for August 2026 is due. Pay online or download receipt.",
        type: "PAYMENT_DUE",
        link: "/dashboard/tenant/payments",
        isRead: false,
        createdAt: new Date(Date.now() - 10 * 60 * 1000),
      },
    ]);

    // 9. Seed Demo Property Inspection (Move-In Handover)
    await PropertyInspection.deleteMany({
      tenant: tenantUser._id,
    });

    const activeLease = await Lease.findOne({ tenant: tenantUser._id });
    if (activeLease) {
      await PropertyInspection.create({
        property: activeLease.property,
        lease: activeLease._id,
        tenant: tenantUser._id,
        owner: ownerUser._id,
        inspectionType: "MOVE_IN",
        status: "APPROVED",
        rooms: [
          {
            roomName: "Living Room & Balcony",
            condition: "EXCELLENT",
            notes: "Balcony sliding doors smooth, fresh whitewash on walls.",
            photos: ["https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=800&q=80"],
          },
          {
            roomName: "Master Bedroom",
            condition: "GOOD",
            notes: "Wardrobe hinges checked. AC remote functional.",
            photos: ["https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=800&q=80"],
          },
          {
            roomName: "Kitchen & Modular Cabinets",
            condition: "GOOD",
            notes: "Chimney working, piped gas connection in place.",
            photos: ["https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=800&q=80"],
          },
          {
            roomName: "Bathrooms & Geysers",
            condition: "GOOD",
            notes: "25L AO Smith geyser verified and working.",
            photos: ["https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=800&q=80"],
          },
        ],
        totalDeduction: 0,
        initialDeposit: activeLease.securityDeposit || 75000,
        finalRefundAmount: activeLease.securityDeposit || 75000,
        signedByOwner: true,
        ownerSignedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        signedByTenant: true,
        tenantSignedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
        inspectionDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        overallNotes: "Initial property handover signed with all keys delivered.",
      });
    }

    // 10. Seed Demo Expenses for Landlord Net Yield & Tax Assistant
    await Expense.deleteMany({ owner: ownerUser._id });

    const ownerProperties = await Property.find({ owner: ownerUser._id });
    if (ownerProperties.length > 0) {
      await Expense.create([
        {
          property: ownerProperties[0]._id,
          owner: ownerUser._id,
          category: "PROPERTY_TAX",
          title: "BBMP Municipal Property Tax FY 2026-27",
          amount: 6200,
          expenseDate: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
          description: "Annual municipal house tax paid to Bruhat Bengaluru Mahanagara Palike via SAS portal.",
          receiptUrl: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=800&q=80",
          paidVia: "NET_BANKING",
          isTaxDeductible: true,
          financialYear: "2026-27",
        },
        {
          property: ownerProperties[0]._id,
          owner: ownerUser._id,
          category: "SOCIETY_DUES",
          title: "Q1 Resident Welfare Society Maintenance",
          amount: 4500,
          expenseDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
          description: "Quarterly clubhouse, security & diesel generator maintenance charges.",
          receiptUrl: "",
          paidVia: "UPI",
          isTaxDeductible: true,
          financialYear: "2026-27",
        },
        {
          property: ownerProperties[0]._id,
          owner: ownerUser._id,
          category: "REPAIRS",
          title: "Kitchen Sink Mixer Tap & Plumbing Fixtures",
          amount: 1850,
          expenseDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
          description: "Replaced faulty Jaguar mixer valve and Teflon plumbing seals.",
          receiptUrl: "",
          paidVia: "UPI",
          isTaxDeductible: true,
          financialYear: "2026-27",
        },
        {
          property: ownerProperties.length > 1 ? ownerProperties[1]._id : ownerProperties[0]._id,
          owner: ownerUser._id,
          category: "INSURANCE",
          title: "ICICI Lombard Home & Fire Insurance Policy",
          amount: 3200,
          expenseDate: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000),
          description: "Annual comprehensive structure & fire hazard insurance coverage.",
          receiptUrl: "",
          paidVia: "CREDIT_CARD",
          isTaxDeductible: true,
          financialYear: "2026-27",
        },
      ]);
    }

    // 11. Seed Demo Tenant Inquiries & Scheduled Visits
    await PropertyInquiry.deleteMany({ owner: ownerUser._id });

    if (ownerProperties.length > 0) {
      await PropertyInquiry.create([
        {
          property: ownerProperties[0]._id,
          owner: ownerUser._id,
          applicantName: "Rohan Kulkarni",
          applicantPhone: "+91 98450 12345",
          applicantEmail: "rohan.kulkarni@techcorp.in",
          visitScheduleDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
          preferredMoveInDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
          message: "Working at RMZ Ecospace. Looking for family occupancy with car parking.",
          status: "VISIT_SCHEDULED",
        },
        {
          property: ownerProperties.length > 1 ? ownerProperties[1]._id : ownerProperties[0]._id,
          owner: ownerUser._id,
          applicantName: "Ananya Deshmukh",
          applicantPhone: "+91 97654 88990",
          applicantEmail: "ananya.d@fintech.co",
          preferredMoveInDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          message: "Would like to know if water supply is 24/7 and if small pets are allowed.",
          status: "NEW",
        },
      ]);
    }

    return NextResponse.json(
      {
        message: "Demo database successfully seeded with all features including marketplace inquiries & leads!",
        data: {
          owner: { id: ownerUser._id, email: ownerUser.email, name: ownerUser.name, pan: ownerUser.panNumber },
          tenant: { id: tenantUser._id, email: tenantUser.email, name: tenantUser.name, defaultPassword: "password123" },
          propertiesCount: 3,
          leasesCount: 1,
          paymentsCount: 2,
          maintenanceTicketsCount: 2,
          conversationsCount: 1,
          notificationsCount: 3,
          inspectionsCount: 1,
          expensesCount: 4,
          inquiriesCount: 2,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/seed error:", error);
    return NextResponse.json({ error: "Failed to seed database" }, { status: 500 });
  }
}

