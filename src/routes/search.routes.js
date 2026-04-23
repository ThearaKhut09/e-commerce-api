const express = require("express");
const { validate } = require("../middleware/validation.middleware");
const { searchSchema } = require("../validators/search/search.validation");
const { search } = require("../controllers/search/search.controller");

const router = express.Router();

router.get("/", validate(searchSchema), search);

module.exports = router;
