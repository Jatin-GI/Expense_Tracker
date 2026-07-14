const { Op, fn, col } = require("sequelize");
const { Category } = require("../models");

const createCategory = async (req, res) => {
  try {
    const user_id = req.user.id;
    console.log(req.user);
    const { name, category_type } = req.body;

    if (!name || !category_type) {
      return res.status(400).json({
        message: "all fields are required",
      });
    }

    if (!user_id) {
      return res.status(400).json({
        message: "user id required",
      });
    }

    const categoryExist = await Category.findOne({
      where: {
        user_id,
        name: { [Op.iLike]: name },
      },
    });

    if (categoryExist) {
      return res.status(400).json({
        message: "Category already exist",
      });
    }

    const create = await Category.create({
      user_id: user_id,
      name: name,
      categoryType: category_type,
    });

    if (!create) {
      return res.status(400).json({
        message: "category not created",
      });
    }

    return res.status(200).json({
      message: "category created successfully",
      data: create,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
};

const getCategories = async (req, res) => {
  try {
    const categories = await Category.findAll({
      where: { user_id: req.user.id },
    });

    const categoryCount = await Category.findAll({
      attributes: [
        "category_type",
        [fn("COUNT", col("category_type")), "count"],
      ],
      where: {
        user_id: req.user.id,
      },
      group: ["category_type"],
    });

    return res.status(200).json({
      message: "categories fetched successfully",
      data: categories,
      summary: categoryCount,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
};

const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const category = await Category.findOne({
      where: {
        id,
        user_id: userId,
      },
    });

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    await category.destroy();

    return res.status(200).json({
      success: true,
      message: "Category deleted successfully.",
    });
  } catch (error) {
    console.error("Delete Category Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

module.exports = { createCategory, getCategories, deleteCategory };
