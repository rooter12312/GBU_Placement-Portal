const http = require('http');

function request(options, data=null){
  return new Promise((resolve,reject)=>{
    const postData = data ? JSON.stringify(data) : null;
    const opts = Object.assign({hostname:'127.0.0.1', port:5000}, options);
    if(postData){
      opts.headers = Object.assign({}, opts.headers, {'Content-Type':'application/json','Content-Length':Buffer.byteLength(postData)});
    }
    const req = http.request(opts, res=>{
      let body='';
      res.on('data',c=>body+=c);
      res.on('end',()=>{
        try{ body = body ? JSON.parse(body) : null } catch(e){}
        resolve({status: res.statusCode, body});
      });
    });
    req.on('error', reject);
    if(postData) req.write(postData);
    req.end();
  });
}

(async ()=>{
  try{
    const companyId = 3; // from recent e2e test
    console.log('GET /api/company/' + companyId + '/jobs');
    const getRes = await request({method:'GET', path:'/api/company/' + companyId + '/jobs'});
    console.log('GET status:', getRes.status);
    console.log('GET body:', JSON.stringify(getRes.body, null, 2));

    console.log('\nPOST /api/company/jobs (create new job)');
    const postRes = await request({method:'POST', path:'/api/company/jobs'}, {
      companyId,
      title: 'E2E Test Role',
      description: 'Testing job creation',
      location: 'Remote',
      salary: 'Competitive',
      requirements: 'Good skills'
    });
    console.log('POST status:', postRes.status);
    console.log('POST body:', JSON.stringify(postRes.body, null, 2));

    console.log('\nGET again after POST');
    const getRes2 = await request({method:'GET', path:'/api/company/' + companyId + '/jobs'});
    console.log('GET2 status:', getRes2.status);
    console.log('GET2 body:', JSON.stringify(getRes2.body, null, 2));
  }catch(e){
    console.error('Error during E2E jobs test:', e);
  }
})();
