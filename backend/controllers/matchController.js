
import ItemReport from "../models/ItemReport.js";
import Match from "../models/Match.js";

// Normalize text before comparing
const normalizeText = (text = "") => {
    return text
        .toLowerCase()
        .replace(/[^\w\s]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
};

// Split text into individual words
const getWords = (text = "") => {
    return normalizeText(text)
        .split(" ")
        .filter(word => word.length > 2);
};

// Calculate similarity between two texts
const calculateTextSimilarity = (text1, text2) => {
    const words1 = new Set(getWords(text1));
    const words2 = new Set(getWords(text2));

    if (words1.size === 0 || words2.size === 0) {
        return 0;
    }

    const commonWords = [...words1].filter(word => words2.has(word));

    return commonWords.length / new Set([...words1, ...words2]).size;
};

// Calculate how similar two item reports are
const calculateMatchScore = (lostItem, foundItem) => {
    let score = 0;
    const reasons = [];

    // Compare categories (25 points)
    if (normalizeText(lostItem.category) === normalizeText(foundItem.category)) {
        score += 25;
        reasons.push("Both items belong to the same category");
    }

    // Compare titles (30 points)
    const titleSimilarity = calculateTextSimilarity(
        lostItem.title,
        foundItem.title
    );

    const titlePoints = Math.round(titleSimilarity * 30);
    score += titlePoints;

    if (titleSimilarity >= 0.5) {
        reasons.push("Item titles contain similar words");
    }

    // Compare descriptions (25 points)
    const descriptionSimilarity = calculateTextSimilarity(
        lostItem.description,
        foundItem.description
    );

    const descriptionPoints = Math.round(descriptionSimilarity * 25);
    score += descriptionPoints;

    if (descriptionSimilarity >= 0.3) {
        reasons.push("Item descriptions contain similar details");
    }

    // Compare locations (15 points)
    if (normalizeText(lostItem.location) === normalizeText(foundItem.location)) {
        score += 15;
        reasons.push("Both items were reported in the same location");
    } else if (
        normalizeText(lostItem.location).includes(normalizeText(foundItem.location)) ||
        normalizeText(foundItem.location).includes(normalizeText(lostItem.location))
    ) {
        score += 8;
        reasons.push("Reported locations are similar");
    }

    // Compare dates (5 points)
    const lostDate = new Date(lostItem.date);
    const foundDate = new Date(foundItem.date);

    const differenceInDays = Math.abs(
        lostDate - foundDate
    ) / (1000 * 60 * 60 * 24);

    if (differenceInDays <= 1) {
        score += 5;
        reasons.push("Lost and found dates are very close");
    } else if (differenceInDays <= 7) {
        score += 3;
        reasons.push("Lost and found dates are within one week");
    }

    score = Math.min(score, 100);

    let matchLevel = "low";

    if (score >= 70) {
        matchLevel = "high";
    } else if (score >= 40) {
        matchLevel = "medium";
    }

    return {
        similarityScore: score,
        matchingReasons: reasons,
        matchLevel
    };
};

// --- Added for Use Case 3 (Manage item reports) ---

// Remove every match that involves this report (used when a report is deleted)
export const deleteMatchesForReport = async (reportId) => {
    const result = await Match.deleteMany({
        $or: [{ lostItem: reportId }, { foundItem: reportId }]
    });

    return result.deletedCount;
};

// Recalculate the potential matches of one report after it was edited
export const recalculateMatchesForReport = async (report) => {
    // 1. Pending matches were based on the old details, so remove them.
    //    Matches that were already accepted or rejected are kept.
    await Match.deleteMany({
        $or: [{ lostItem: report._id }, { foundItem: report._id }],
        status: "pending"
    });

    // 2. A resolved report should not get new matches
    if (report.status !== "active") {
        return 0;
    }

    // 3. Compare the report with every active report of the opposite type
    const oppositeType = report.reportType === "lost" ? "found" : "lost";

    const otherReports = await ItemReport.find({
        reportType: oppositeType,
        status: "active"
    });

    let count = 0;

    for (const other of otherReports) {
        const lostItem = report.reportType === "lost" ? report : other;
        const foundItem = report.reportType === "lost" ? other : report;

        const result = calculateMatchScore(lostItem, foundItem);

        if (result.similarityScore < 30) {
            continue;
        }

        await Match.findOneAndUpdate(
            { lostItem: lostItem._id, foundItem: foundItem._id },
            {
                $set: {
                    similarityScore: result.similarityScore,
                    matchingReasons: result.matchingReasons,
                    matchLevel: result.matchLevel
                },
                $setOnInsert: { status: "pending" }
            },
            { upsert: true, runValidators: true }
        );

        count++;
    }

    return count;
};

// Generate potential matches from active lost and found reports
export const generatePotentialMatches = async (req, res) => {
    try {
        const lostItems = await ItemReport.find({
            reportType: "lost",
            status: "active"
        });

        const foundItems = await ItemReport.find({
            reportType: "found",
            status: "active"
        });

        const generatedMatches = [];

        for (const lostItem of lostItems) {
            for (const foundItem of foundItems) {
                const result = calculateMatchScore(lostItem, foundItem);

                // Only save matches with a score of at least 30
                if (result.similarityScore < 30) {
                    continue;
                }

                const match = await Match.findOneAndUpdate(
                    {
                        lostItem: lostItem._id,
                        foundItem: foundItem._id
                    },
                    {
                        $set: {
                            similarityScore: result.similarityScore,
                            matchingReasons: result.matchingReasons,
                            matchLevel: result.matchLevel
                        },
                        $setOnInsert: {
                            status: "pending"
                        }
                    },
                    {
                        new: true,
                        upsert: true,
                        runValidators: true
                    }
                );

                generatedMatches.push(match);
            }
        }

        return res.status(200).json({
            message: "Potential matches generated successfully.",
            totalMatches: generatedMatches.length,
            matches: generatedMatches
        });

    } catch (error) {
        console.error("Matching error:", error);

        return res.status(500).json({
            message: "Failed to generate potential matches."
        });
    }
};
