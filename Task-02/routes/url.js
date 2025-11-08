const { handleGenerateShortUrl, handleRedirectUrl, handleAnalytics } = require('../controller/url');

const router = require('express').Router();

router.post('/',handleGenerateShortUrl);

router.get('/:shortId',handleRedirectUrl);

router.get('/analystics/:shortId',handleAnalytics);


module.exports = router;