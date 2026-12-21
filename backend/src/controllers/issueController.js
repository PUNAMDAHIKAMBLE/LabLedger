
const Issue = require("../models/Issue");
const Equipment = require("../models/Equipment");

// Report a new issue
const createIssue = async (req, res) => {
  try {
    const { title, description, equipment, priority } = req.body;

    if (!title || !description || !equipment) {
      return res.status(400).json({
        success: false,
        message: "Title, description and equipment are required",
      });
    }

    const equipmentExists = await Equipment.findById(equipment);

    if (!equipmentExists) {
      return res.status(404).json({
        success: false,
        message: "Equipment not found",
      });
    }

    const issue = await Issue.create({
      title,
      description,
      equipment,
      priority: priority || "medium",
      reportedBy: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: "Issue reported successfully",
      issue,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Get all issues
const getIssues = async (req, res) => {
  try {
    const filter =
      req.user.role === "admin"
        ? {}
        : { reportedBy: req.user._id };

    const issues = await Issue.find(filter)
      .populate("equipment", "name assetTag lab location status")
      .populate("reportedBy", "name email")
      .populate("assignedTo", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: issues.length,
      issues,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get single issue
const getIssueById = async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id)
      .populate("equipment")
      .populate("reportedBy", "name email")
      .populate("assignedTo", "name email");

    if (!issue) {
      return res.status(404).json({
        success: false,
        message: "Issue not found",
      });
    }

    if (
      req.user.role !== "admin" &&
      issue.reportedBy._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    res.status(200).json({ success: true, issue });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Invalid issue ID",
    });
  }
};

// Update issue
const updateIssue = async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id);

    if (!issue) {
      return res.status(404).json({
        success: false,
        message: "Issue not found",
      });
    }

    if (req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Only admins can update issues",
      });
    }

    const allowedFields = [
      "status",
      "priority",
      "assignedTo",
      "resolutionNote",
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        issue[field] = req.body[field];
      }
    });

    if (issue.status === "resolved") {
      issue.resolvedAt = new Date();
    } else {
      issue.resolvedAt = null;
    }

    await issue.save();

    res.status(200).json({
      success: true,
      message: "Issue updated successfully",
      issue,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete issue
const deleteIssue = async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id);

    if (!issue) {
      return res.status(404).json({
        success: false,
        message: "Issue not found",
      });
    }

    if (
      req.user.role !== "admin" &&
      issue.reportedBy.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    await issue.deleteOne();

    res.status(200).json({
      success: true,
      message: "Issue deleted successfully",
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createIssue,
  getIssues,
  getIssueById,
  updateIssue,
  deleteIssue,
};
