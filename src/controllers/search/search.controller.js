const { asyncHandler } = require("../../utils/async-handler");
const { globalSearch } = require("../../services/search/search.service");

const search = asyncHandler(async (req, res) => {
  const result = await globalSearch(req.validated.query);
  res.json({
    success: true,
    ...result,
  });
});

module.exports = {
  search,
};
