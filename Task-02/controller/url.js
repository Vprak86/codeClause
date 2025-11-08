const shortid = require('shortid');
const qrcode = require('qrcode')
const URL = require('../model/url')


async function handleGenerateShortUrl(req,res){
    const body = req.body;
    if(!body.url) return res.status(404).json({error: "url not found"});
    const ShortId = shortid();
    await URL.create({
        shortId: ShortId,
        redirectURL: body.url,
        visitHistory: [],
        createdBy: req.user._id,

    });
    qrcode.toDataURL(body.url,(err,src)=>{
        return res.render("home",{
            qr_code:src,
            id: ShortId, 
        })
    })
    // return res.render("home",{
    //     id: ShortId,
    // })
    // return res.json({id: ShortId })
}

async function handleRedirectUrl(req,res){
    const shortId = req.params.shortId;
    
    const result = await URL.findOneAndUpdate({
        shortId,
    },{$push:{
        visitHistory:{
            timestamp:Date.now()
        }
    }
    });
    return res.redirect(result.redirectURL);
}

async function handleAnalytics(req,res){
    const shortId = req.params.shortId;
    const result = await URL.findOne({shortId});

    return res.json({
        totalClicks: result.visitHistory.length,
        analytics: result.visitHistory,
    })
    
}

module.exports = {
    handleGenerateShortUrl,
    handleRedirectUrl,
    handleAnalytics,
}