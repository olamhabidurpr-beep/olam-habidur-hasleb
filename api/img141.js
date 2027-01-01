const D=[...require("./dvori141-data1.js"),...require("./dvori141-data2.js"),...require("./dvori141-data3.js")];
module.exports=(req,res)=>{const n=parseInt((req.query||{}).n,10);if(!n||n<1||n>D.length){res.status(404).end();return;}res.setHeader("Content-Type","image/jpeg");res.setHeader("Cache-Control","public, max-age=604800, immutable");res.status(200).send(Buffer.from(D[n-1],"base64"));};
