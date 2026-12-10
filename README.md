# LostLink



**Course:** Electronic Business Development (BINF 503) · Winter 2026
**Instructor:** Dr. Nourhan Hamdi
**Teaching Assistants:** Mr. Nour Gaser, Mr. Omar Alaa, Ms. Mariam Khalid, Mr. Younes Zied, Mr. Mahmoud Hani

## 1. Team

| Name | Student ID | Tutorial group | GitHub username |
|---|---|---|---|
| Mariam Sherif | 16006533 | T2 | mariaamsherif |
| Nour El Bably | 16002963 | T2 | nourelbably |
| Sama Omar | 16003067 | T2 | samaomaar23-web |
| Yassin Wael | 16007988 | T2 | dodogomma2024-glitch |
| Abdallah Elashry | 16002615 | T2 | dadahanyelashry-prog |
| Saad Aboshala | 16020507 | T2 | saed-2004 |


## 2. The idea



LostLink is a web-based platform that connects people who have lost belongings with individuals who find and report them, as well as official Lost & Found departments in locations such as malls, airports, hotels and restaurants. The platform allows users to report lost or found items, identifies possible matches between reports based on details such as descriptions, categories and locations, and helps the involved parties communicate and arrange the recovery of belongings. Its goal is to simplify the lost-and-found process, improve the chances of recovering belongings, and provide one centralized platform for managing lost and found items.

## 3. Features

### 3.1 The full product


- User registration and login with different account roles.
- Create lost and found item reports, including item descriptions, categories, locations, dates and photos.
- View, edit and delete submitted item reports.
- Automatically compare lost and found reports based on item descriptions, categories, locations and dates to identify potential matches.
- Display suggested matches with the relevant lost and found item details.
- Allow users to review, accept or reject suggested matches.
- Enable users to send and receive messages regarding potential matches.
- Allow users to submit ownership claims and provide descriptions of proof.
- Enable official Lost & Found departments to review ownership claims and approve or reject them.
- Update item statuses to indicate when items have been matched or recovered.
- Send notifications about potential matches and updates to reports and ownership claims.
- Provide administrators with tools to manage users, item reports and inappropriate content.

### 3.2 The use cases we will build



| # | Use case | What the user does | What they see | What is stored |
|---|---|---|---|---|
| 1 | Registration and login | Registers with name, email and password; logs in with email and password | Their home page, with their name in the header | A User, with the password hashed |
| 2 | Submit an item report | Selects lost or found and submits the item's title, description, category, location, date and optional photo | A confirmation message and the submitted report in their profile | An ItemReport containing the item details, report type, status and user ID |
| 3 | Manage item reports | Views their reports and chooses to edit, update the status of or delete a report | Their updated report list and a confirmation of the action | An ItemReport that is retrieved, updated or deleted |
| 4 | Review potential matches | Opens suggested matches and accepts or rejects a potential match between a lost and found item | Suggested lost and found reports with their details and match status | A Match linking the lost and found reports, with its status |
| 5 | Send and receive messages | Selects a potential match and sends a message to the other user involved | The conversation and received replies | A Message containing the content, sender ID, receiver ID, related match ID and timestamp |
| 6 | Verify claims and manage recovery | An official department representative reviews ownership claims and approves or rejects them; users can withdraw pending claims | A dashboard of pending claims for representatives and claim status for users | A Claim containing the item report, claimant, department representative, proof description and status |
## 4. Who owns what


| Member | Use case |
|---|---|
| Yassin Wael | 1. Registration and login |
| Nour El Bably | 2. Submit an item report |
| Sama Omar | 3. Manage item reports |
| Mariam Sherif | 4. Review potential matches |
| Abdallah Elashry | 5. Send and receive messages |
| Saad Aboshala | 6. Verify claims and manage recovery |

## 5. Data model

### User

```js
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    username: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
      lowercase: true
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    password: {
      type: String,
      required: true
    },
    profilePicture: {
      type: String,
      default: ""
    }
  },
  {
    timestamps: true
  }
);
```

### ItemReport

```js
const itemReportSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      required: true,
      trim: true
    },
    category: {
      type: String,
      required: true,
      trim: true
    },
    reportType: {
      type: String,
      enum: ["lost", "found"],
      required: true
    },
    location: {
      type: String,
      required: true,
      trim: true
    },
    date: {
      type: Date,
      required: true
    },
    photo: {
      type: String,
      default: ""
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    status: {
      type: String,
      enum: ["active", "resolved"],
      default: "active"
    }
  },
  { timestamps: true }
);
```

### Match

```js
const matchSchema = new mongoose.Schema(
  {
    lostItem: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ItemReport",
      required: true
    },
    foundItem: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ItemReport",
      required: true
    },
    status: {
      type: String,
      enum: ["pending", "accepted", "rejected"],
      default: "pending"
    },
    similarityScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },
    matchingReasons: {
      type: [String],
      default: []
    },
    matchLevel: {
      type: String,
      enum: ["high", "medium", "low"],
      default: "low"
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },
    reviewDate: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

matchSchema.index(
  { lostItem: 1, foundItem: 1 },
  { unique: true }
);

matchSchema.index({ status: 1, createdAt: -1 });
matchSchema.index({ similarityScore: -1 });
```

### Claim

```js
const claimSchema = new mongoose.Schema({
  itemReport: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "ItemReport",
    required: true
  },
  claimant: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  departmentRepresentative: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },
  proofDescription: {
    type: String,
    required: true,
    trim: true
  },
  proofImage: {
    type: String,
    default: ""
  },
  status: {
    type: String,
    enum: ["pending", "approved", "rejected"],
    default: "pending"
  }
}, { timestamps: true });

claimSchema.index(
  { itemReport: 1 },
  {
    unique: true,
    partialFilterExpression: { status: "approved" }
  }
);
```

### Message

```js
const messageSchema = new mongoose.Schema({
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  receiver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  match: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Match",
    default: null
  },
  conversationKey: {
    type: String,
    default: null
  },
  content: {
    type: String,
    required: true,
    trim: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});
```

## 6. Run it locally

### Back end

Open a terminal in the project folder and run:

```bash
cd backend
npm install
```

Create your environment file by copying `.env.example`:

**Windows PowerShell:**
```powershell
Copy-Item .env.example .env
```

Open the newly created `.env` file and enter your own environment variable values.

| Variable | Purpose |
|---|---|
| `MONGODB_URI` | MongoDB connection string used to connect to the database. |
| `JWT_SECRET` | Secret key used to sign and verify authentication tokens. |
| `PORT` | Port used by the backend server. The default is 3000. |

Start the backend:

```bash
npm start
```

The API runs at `http://localhost:3000`.

### Front end

Open a **second terminal** in the project folder and run:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite in the terminal, usually `http://localhost:5173`.