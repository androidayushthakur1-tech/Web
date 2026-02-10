# 🔄 Service Provider Task System - Visual Flow

## 📱 Customer Flow (No Changes)

```
┌─────────────┐
│   Customer  │
│  Browses    │
│  Services   │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  Adds to    │
│   Cart      │
│  (Multiple  │
│  Services)  │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  Checkout   │
│  - Address  │
│  - Payment  │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│   ORDER     │
│  CREATED    │
│  (Database) │
└──────┬──────┘
       │
       │ ⭐ NEW: Automatic Task Creation
       │
       ▼
```

## ⚙️ System Task Creation (Automatic)

```
ORDER PLACED
     │
     ▼
┌────────────────────────────────┐
│  createServiceTasksFromOrder() │
│                                │
│  For each cart item:           │
│  1. Extract service details    │
│  2. Parse date/time            │
│  3. Calculate payout (80%)     │
│  4. Calculate platform fee     │
│  5. Create task document       │
│  6. Link related tasks         │
└────────┬───────────────────────┘
         │
         ▼
┌────────────────────────────────┐
│     service_tasks Collection   │
│                                │
│  Task 1: Service A @ 10:00 AM  │
│  ├── orderId: ORDER-001        │
│  ├── providerId: null          │
│  ├── status: pending           │
│  ├── payoutAmount: ₹800        │
│  └── relatedTaskIds: [Task2]   │
│                                │
│  Task 2: Service B @ 11:15 AM  │
│  ├── orderId: ORDER-001        │
│  ├── providerId: null          │
│  ├── status: pending           │
│  ├── payoutAmount: ₹640        │
│  └── relatedTaskIds: [Task1]   │
└────────────────────────────────┘
```

## 👷 Provider Discovery (New Feature)

```
┌─────────────────┐
│    PROVIDER     │
│   Opens App     │
└────────┬────────┘
         │
         ▼
┌─────────────────────────────────┐
│  getAvailableTasksForProvider() │
│                                 │
│  Query Filters:                 │
│  ✓ serviceCategory IN skills    │
│  ✓ status == 'pending'          │
│  ✓ providerId == null           │
│  ✓ city == provider.city        │
│  ✓ date == selected_date        │
└────────┬────────────────────────┘
         │
         ▼
┌─────────────────────────────────┐
│      groupRelatedTasks()        │
│                                 │
│  Analyzes tasks:                │
│  • Same orderId?                │
│  • Same address?                │
│  • Compatible times?            │
│  • Time gap < 3 hours?          │
│                                 │
│  Groups detected → Smart UI     │
└────────┬────────────────────────┘
         │
         ▼
```

## 🎯 Provider UI Display

```
╔═══════════════════════════════════════════════╗
║   🎯 SMART GROUP OPPORTUNITY                  ║
║                                               ║
║   2 Related Services • Same Location          ║
║   15 min gap between tasks                    ║
║                                               ║
║   ┌─────────────────────────────────┐        ║
║   │ 1️⃣ AC Repair                    │        ║
║   │    10:00 AM - 11:00 AM          │        ║
║   │    ₹800 earnings                │        ║
║   └─────────────────────────────────┘        ║
║                                               ║
║   ┌─────────────────────────────────┐        ║
║   │ 2️⃣ AC Service                   │        ║
║   │    11:15 AM - 12:00 PM          │        ║
║   │    ₹640 earnings                │        ║
║   └─────────────────────────────────┘        ║
║                                               ║
║   📍 B10, IIT Mandi North Campus             ║
║   👤 Ayush Thaur • 📞 7018401540              ║
║                                               ║
║   💰 Total Earnings: ₹1,440                   ║
║                                               ║
║   [ Accept All (2 tasks) ] [ Individual ]    ║
╚═══════════════════════════════════════════════╝

─────────────────────────────────────────────────

╔═══════════════════════════════════════════════╗
║   Individual Tasks                            ║
║                                               ║
║   Plumbing Service                            ║
║   📅 Jan 15 • 🕐 2:00 PM • ₹500               ║
║   📍 Different Location                       ║
║   [ Accept Task ]                             ║
╚═══════════════════════════════════════════════╝
```

## ✅ Task Acceptance Flow

### Option 1: Accept Group
```
Provider clicks "Accept All"
         │
         ▼
┌────────────────────────────┐
│   acceptTask(              │
│     taskId,                │
│     providerId,            │
│     providerName,          │
│     acceptGroup = TRUE     │
│   )                        │
└────────┬───────────────────┘
         │
         ▼
┌────────────────────────────┐
│  Atomic Transaction:       │
│  1. Get main task          │
│  2. Get all relatedTaskIds │
│  3. Check all still pending│
│  4. Assign provider to ALL │
│  5. Update status → accepted│
│  6. Lock from others       │
└────────┬───────────────────┘
         │
         ▼
┌────────────────────────────┐
│  Result:                   │
│  ✅ 2 tasks accepted       │
│  💰 ₹1,440 total earnings  │
│  📅 Added to schedule      │
└────────────────────────────┘
```

### Option 2: Accept Individual
```
Provider clicks "Accept Task"
         │
         ▼
┌────────────────────────────┐
│   acceptTask(              │
│     taskId,                │
│     providerId,            │
│     providerName,          │
│     acceptGroup = FALSE    │
│   )                        │
└────────┬───────────────────┘
         │
         ▼
┌────────────────────────────┐
│  Single Task Update:       │
│  1. Assign provider        │
│  2. Update status          │
│  3. Related tasks remain   │
│     available for others   │
└────────┬───────────────────┘
         │
         ▼
┌────────────────────────────┐
│  Result:                   │
│  ✅ 1 task accepted        │
│  💰 ₹800 earnings          │
│  Other task still visible  │
│  to other providers        │
└────────────────────────────┘
```

## 💰 Payment Flow Architecture

```
CUSTOMER PAYS ₹1,800
       │
       │ (Single payment)
       │
       ▼
┌────────────────────┐
│  orders/ORDER-001  │
│  payment:          │
│    status: 'paid'  │
│    total: ₹1,800   │
└─────────┬──────────┘
          │
          │ Split into tasks
          │
          ▼
┌─────────────────────────────────┐
│  service_tasks/TASK-001         │
│  ├── servicePrice: ₹1,000       │
│  ├── payoutAmount: ₹800 (80%)   │
│  ├── platformFee: ₹200 (20%)    │
│  └── payoutStatus: 'pending'    │
└─────────────────────────────────┘
          │
┌─────────────────────────────────┐
│  service_tasks/TASK-002         │
│  ├── servicePrice: ₹800         │
│  ├── payoutAmount: ₹640 (80%)   │
│  ├── platformFee: ₹160 (20%)    │
│  └── payoutStatus: 'pending'    │
└─────────────────────────────────┘

Provider completes TASK-001
          │
          ▼
┌─────────────────────────────────┐
│  payoutStatus: 'eligible'       │
│  Provider can claim ₹800        │
└─────────────────────────────────┘

TASK-002 still independent
(can be completed later or by different provider)
```

## 🔐 Security Model

```
┌──────────────────────────────────────┐
│      service_tasks/{taskId}          │
│                                      │
│  READ ACCESS:                        │
│  ✅ Provider (matching skills)       │
│  ✅ Customer (own tasks)             │
│  ✅ Admin (all tasks)                │
│                                      │
│  WRITE ACCESS:                       │
│  ✅ System/Admin (create)            │
│  ✅ Provider (accept pending)        │
│  ✅ Provider (update own tasks)      │
│  ❌ Direct deletion                  │
└──────────────────────────────────────┘
```

## 📊 Data Relationships

```
┌──────────────┐          ┌──────────────┐
│    orders    │          │ service_tasks│
│              │          │              │
│  ORDER-001   │◀─────────│  TASK-001    │
│  total: 1800 │  orderId │  payout: 800 │
│              │          │  status: ... │
└──────────────┘          └──────┬───────┘
                                 │
                          relatedTaskIds
                                 │
                          ┌──────▼───────┐
                          │  TASK-002    │
                          │  payout: 640 │
                          │  status: ... │
                          └──────────────┘
```

## 🎯 Smart Grouping Logic

```
┌────────────────────────────────────────┐
│  Are tasks related?                    │
│                                        │
│  ✓ Same orderId?         [Yes/No]     │
│  ✓ Same address?         [Yes/No]     │
│  ✓ Same day?             [Yes/No]     │
│  ✓ Times compatible?                  │
│    - No overlap          [Yes/No]     │
│    - Gap < 3 hours       [Yes/No]     │
│    - Buffer ≥ 15 min     [Yes/No]     │
│                                        │
│  If ALL YES → Group them! 🎯           │
└────────────────────────────────────────┘

Example Timeline:
─────────────────────────────────────────
10:00       11:00    11:15       12:00
  │───AC Repair───│ 15min │─AC Service─│
                   gap
  ├──────────────────────────────────────┤
         Compatible! Can be grouped ✅
```

## 🚀 System Benefits

```
┌─────────────────┐     ┌─────────────────┐
│   CUSTOMER      │     │    PROVIDER     │
│                 │     │                 │
│ ✓ One simple    │     │ ✓ See only      │
│   order         │     │   relevant work │
│                 │     │                 │
│ ✓ No changes    │     │ ✓ Smart         │
│   to UX         │     │   grouping      │
│                 │     │                 │
│ ✓ Track one     │     │ ✓ Maximize      │
│   order status  │     │   earnings      │
└─────────────────┘     └─────────────────┘
         │                       │
         └───────────┬───────────┘
                     │
              ┌──────▼──────┐
              │   PLATFORM  │
              │             │
              │ ✓ Fair 80/20│
              │   split     │
              │             │
              │ ✓ Scalable  │
              │   to 1000s  │
              │   providers │
              │             │
              │ ✓ Partial   │
              │   completion│
              │   support   │
              │             │
              │ ✓ Automated │
              │   matching  │
              └─────────────┘
```

---

## Quick Reference

| Component | File | Purpose |
|-----------|------|---------|
| **Types** | `serviceTasks.ts` | Interfaces & types |
| **Logic** | `serviceTaskManager.ts` | Create, group, accept tasks |
| **UI** | `ProviderTaskList.tsx` | Provider interface |
| **Integration** | `CheckoutPage.tsx` | Auto-create on order |
| **Security** | `firestore.rules` | Access control |

**Status:** ✅ Fully Implemented | Firestore Rules Deployed

**Next:** Test with real order → See tasks in Firebase Console → Display provider UI
