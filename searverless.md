# stun-home serverless functions
code base

//included libraries used by this file

var functions = require('firebase-functions');
const Twitter = require('twitter');
const cors = require('cors')({origin: true});
var axios = require('axios');
var reader = require('feed-reader');
let Parser = require('rss-parser');
var parse = require('feed-reader').parse;
var admin = require('firebase-admin');
const googleTrends = require('google-trends-api');



#admin.initializeApp(functions.config().firebase);

// setting twitter client and tokens spaces
const getTwitterClient = (key, secret) => {
  return new Twitter({
  consumer_key :;
  consumer_secret :;
  access_token_key:;
  access_token_secret:;
  });
}


//Below code invoked by user of app by default the application is not designed to spy on user data
I am, developer, originally from pakistan so. I have locked the woied to pakistan and upon login app do not not show any pop-up for location but users can 
choose to see trends based on woieds provided by twitter. well. I am not sure if those were provided by twitter or Yahoo. but for refference I've saved those in firebase realtime database

const callApi = (request, response, url) => {
  
  if (request.method == "POST") {
    const woeid = request.body.woeid;
    var options = { id: woeid,
      count: 20 };
  } 
  else{
    var options = { id: 23424922,
      count: 15 };
  }
  let client = getTwitterClient(request.query.key, request.query.secret);  
  client.get(url, options, function(error, tweets, res) {
    if (!error) {
      response.status(200).send(tweets);
    }
  });
}


///////***Following functions are provided by twitter which are redialy accessable to call from firebase enable apps (const Twitter = require('twitter');)*****////////////

// Doc: https://developer.twitter.com/en/docs/tweets/timelines/api-reference/get-statuses-home_timeline
// exports.timeline = functions.https.onRequest((request, response) => {
//   cors(request, response, () => {
//     callApi(request, response, 'statuses/home_timeline');
//   });
// });

// Doc: https://developer.twitter.com/en/docs/tweets/post-and-engage/api-reference/get-favorites-list
// exports.like = functions.https.onRequest((request, response) => {
//   cors(request, response, () => {
//     callApi(request, response, 'favorites/list');
//   });
// });

//Doc: https://developer.twitter.com/en/docs/tweets/post-and-engage/api-reference/get-statuses-retweets_of_me
// exports.ownTweets = functions.https.onRequest((request, response) => {
//   cors(request, response, () => {
//     callApi(request, response, 'statuses/retweets_of_me');
//   });
// });

// exports.retweets = functions.https.onRequest((request, response) => {
//   cors(request, response, () => {
//     callApi(request, response, 'statuses/retweets_of_me');
//   });
// });


////***This application exporting trends function only from twitter available functions***//////
exports.trends = functions.https.onRequest((request, response) => {
  cors(request, response, () => {
    callApi(request, response, 'trends/place');
  });
});



////***!!This application exporting gtrends function 'consult google doc'(const googleTrends = require('google-trends-api');)!!***////


exports.gtrends = functions.https.onRequest((request, response) => {
  cors(request, response, () => {

        //If not a post request return not allowed
        if (request.method !== "POST") {
          return res.status(401).json({
            message: "Not allowed"
          });
        } 

    const funcID = request.body.funcID;
    const RegID = request.body.RegID;
    const keyword = request.body.keyword;

  if(funcID == 1){
    googleTrends.interestOverTime({keyword: keyword}).then(function(results){
    response.status(200).send(results);
    }).catch(function(err){
    return response.status(500).json({
      error: err
      })
    });
  }
  else if (funcID == 2){
      googleTrends.realTimeTrends({
          geo: RegID,
          category: 'all',
      }, function(err, results) {
        if (!err) {
          response.status(200).send(results);
        }
      }).catch(function(err){
        return response.status(500).json({
          error2: err
          })
        });
  }
  else if(funcID == 3)
  {
    googleTrends.dailyTrends({
      geo: RegID,
      trendDate: new Date(Date.now()),
  }, function(err, results) {
    if (!err) {
      response.status(200).send(results);
    }
  }).catch(function(err){
    return response.status(500).json({
      error2: err
      })
    });
  }
  else{
    return response.status(500).json({
      error: "No funcID was passed"
      })
  }
   });
  });

//this function used by app to fetch the data from integrated news rooms (landing page buttons can invoke this) 
(this should be automated in lined with task : one liner. but currently fetching data from realtime db of ns)

exports.newsroomFeed = functions.https.onRequest( (req,res) =>{
    cors(req, res, ()=>{

      //If not a post request return not allowed
    if (req.method !== "POST") {
      return res.status(401).json({
        message: "Not allowed"
      });
    }

    //Post Parameters
    const urlpost = req.body.baseUrl;
    const count = req.body.storyCount;    
    // if(!urlpost && !count){
    var url = urlpost+"wp-json/wp/v2/posts?per_page="+count+"&_embed";
    //console.log(url)
    return axios.get(url).then(response => {
    
      return res.status(200).json({
        message: response.data
        })
      }).catch( err => {
        return res.status(500).json({
        error: err
      })
    })
    // }
    // else{
    //   return res.status(200).json({
    //     message: "invalid or incomplete arguments"
    //     })
    // }
    })
  });
  
  
  //?***!!--
  the bad ass piece of code which work only when user is authenticated using fireauth tokkens
  it tracks user searches. Please read detailed comments in next code block
  --!!***?//
  
  exports.BebLyjoJKxV9ftplsGW0apPaMvRNyfUQZBbLKC3Q = functions.https.onRequest( (req, res) => {

  cors(req, res, () => {

    //If not a post request return not allowed
    if (req.method !== "POST") {
      return res.status(401).json({
        message: "Not allowed"
      });
    } 

    //Post Parameters
    const words = req.body.ser;
    const zuban = req.body.zuban;
    const userid = req.body.uid;
    const dipt = req.body.dipt;
    const func = req.body.func;
    
    const date = new Date(Date.now() - (Date.now() % 86400000))
    
    //Base Raference for setting Gas counter 
    var baseRef = admin.database().ref(`/users-search-data/users/${userid}/${date}/${Date.now()}/`);
    //Root Reference for per date
    var rootRef = admin.database().ref(`/users-search-data/users/${userid}/${date}`);
    //gas counter Reference
    var counterRef = rootRef.child(`/counter`);
    
    if(func=="search"){
    counterRef.once('value').then((snapshot) => { 
      //Getting value of gas counter in snapshot if > 0 execute the query & Update gas counter Value to Value-1
      if(snapshot.val()>0){
        var url = "https://newsapi.org/v2/everything?q="+words+"&language="+zuban+"&apiKey=ca2dbdb404f944c6bd5489ef37935ef5";
        return axios.get(url).then(response => {
          //If Fooler API resulted not in 0 results than update gas counter and return the res
          if(response.data.totalResults!=0){
            console.log("I am substrating the gas counter by 1 :"+ snapshot.val())
            baseRef.set({"keyword":words,"dpit":dipt,"search-results":response.data});
            rootRef.child(`/`).update({
               "counter": snapshot.val()-1
              });
            
              
          
          }// for all other cases do not update gas counter and return the res
            
            return res.status(200).json({
            message: response.data
            })
        }).catch( err => {
        return res.status(500).json({
          error: err
          })
        })
      }//On first Instance of a new date if the value of gas counter in snapshot is null because there
      //is no gas counter created at this point so, we will add a counter if Fooler api returns more than 0 rows
      else if (snapshot.val()==null){
        var url = "https://newsapi.org/v2/everything?q="+words+"&language="+zuban+"&apiKey=ca2dbdb404f944c6bd5489ef37935ef5";
        return axios.get(url).then(response => {
          //If Fooler API resulted in 0 results do not create a gas counter
          if(response.data.totalResults!=0){
            console.log("I am setting the gas counter by 2")
            baseRef.set({"keyword":words,"dpit":dipt,"search-results":response.data});
            rootRef.child(`/`).update({
               "counter": 2
              });
            
              
          }/// results > 0 update gas counter
          
          return res.status(200).json({
            message: response.data
            }) 
        
        }).catch( err => {
        return res.status(500).json({
          error: err
          })
        })

      }
      //else return Gas Limit is Reached
       else{ return res.status(200).json({
        message: "Gas Limit Reached"
          })}
      
      
       }).catch(error => {
        console.error(error);
        res.error(500);
    });
  }  else {

    
    counterRef.once('value').then((snapshot) => {
      if(snapshot.val()>0){
        return res.status(200).json({
          message: snapshot.val()
          })
      }
      else if(snapshot.val()==null)
      {
        rootRef.child(`/`).update({
          "counter": 2
         });
         return res.status(200).json({
          message: 2
          })
      }
      else{
        return res.status(200).json({
          message: 0
          })
      }

    }).catch(error => {
      console.error(error);
      res.error(500);
  });

  }

  });
});
