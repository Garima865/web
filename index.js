let express = require("express")

let path = require("path")

let{MongoClient , ObjectId } =require("mongodb")

let session =require ("express-session")

app=express()

let client = new MongoClient("mongodb+srv://ginni8719:123%40Heights@cluster0.rrf3i17.mongodb.net/")


app.use(session({
    secret : "kdxaiexnc56c68v",
    resave : false ,
    saveUninitialized:false
}));

app.set("view engine" ,"ejs");

app.set("views",path.join(__dirname,"views"));


app.use("/static" ,express.static(path.join(__dirname , "public")))



app.get("/home" ,async (req ,res)=>{
      
    await client.connect();
    let db= client.db("garima_db");
    let collection = db.collection("cloth")
    let collection1 = db.collection("category")
    
    let products=await collection.find().toArray()
    let cats=await collection1.find().toArray()

    let login_status =false ;

    let user = "";

    let cart_item ="";

    if(req.session.user){
        login_status = true;
        user =req.session.user

        let cart =db.collection("cart");

        cart_item =await cart.find({email : req.session.user.email}).toArray();
    }
    res.render("home" , {products:products ,cats:cats , login_status : login_status , user : user ,cart_item:cart_item })

});



app.get("/product_details/:alias" ,async (req ,res)=>{
      
    let alias =req.params.alias;
    await client.connect();
    let db= client.db("garima_db");
    let products = db.collection("cloth")
    let collection1 = db.collection("category")
    let cats=await collection1.find().toArray()
    
    let resp=await products.find({pr_alias : alias}).toArray()

     let login_status =false ;

    let user = "";

    if(req.session.user){
        login_status = true;
        user =req.session.user
    }

    res.render("product_details" , {product :resp , cats :cats , login_status : login_status , user : user})
});

app.get("/cat_details/:id" ,async (req ,res)=>{
      
    let cat_id =parseInt(req.params.id);

    await client.connect();
    let db= client.db("garima_db");

    let products = db.collection("cloth")
    let collection1 = db.collection("category")

    let resp = await products.find({cat_id :cat_id}).toArray()
    let cats = await collection1.find().toArray()

    let login_status =false ;

    let user = "";

    if(req.session.user){
        login_status = true;
        user =req.session.user
    }

    res.render("cat_details" , { products : resp , cats :cats , login_status : login_status , user : user })
});

app.get("/register",(req ,res)=>{
    res.render("sign_up")
});

app.get("/do_register" ,async (req ,res)=>{

    let username = req.query.username;
    let email = req.query.email;
    let password = req.query.password;

    await client.connect();

    let db =client.db("garima_db");
    let user = db.collection("webmails");

    await user.insertOne({
        username : username ,
        email :email ,
        password : password
    })

    res.redirect("/home")
});

app.get("/login",(req ,res)=>{
    res.render("sign-in" ,{msg : ""})
})

app.get("/do-login",async(req ,res)=>{

    let email = req.query.email 
    let password = req.query.password

    await client.connect()

    let db =client.db("garima_db")
    let user = db.collection("webmails");

    let resp = await user.find({email : email , password:password}).toArray()

    if(resp.length==0){
       res.render("sign-in" , {msg :" invalid id or password"})
    }
    else{
          
        req.session.user = { email : email , username : resp[0].username}
 
        res.redirect("/home")
    }

})

app.get("/logout" , (req ,res)=>{

    req.session.user =null 

    res.redirect("/home")

});

app.get("/add_cart/:id" ,async(req ,res )=>{

    let id = parseInt(req.params.id);
    await client.connect()

    let db = client.db("garima_db")
    let product =db.collection("cloth")

    let resp = await product.find({id:id}).toArray();

    let user = req.session.user;

    let email = user.email;

    let cart_item ={
        pr_name : resp[0].pr_name,
        pr_image : resp[0].pr_image,
        pr_sale_price : resp[0].pr_sale_price,
        email :email 
    }

    let cart =db.collection("cart");

    await cart.insertOne(cart_item);

    res.redirect("/home")

});

app.get("/removecart/:id" ,async(req ,res )=>{

    let id = req.params.id ;

    await client.connect();

    let db = client.db("garima_db")

    let cart =db.collection("cart")

    await cart.deleteOne({_id : ObjectId.createFromHexString(id)})

    res.redirect("/home")

});
app.get("/viewcart" ,async(req ,res )=>{

   await client.connect();
    let db= client.db("garima_db");
   
    let collection1 = db.collection("category")
   
    let cats=await collection1.find().toArray()

    let login_status =false ;

    let user = "";

    let cart_item ="";

    if(req.session.user){
        login_status = true;
        user =req.session.user

        let cart =db.collection("cart");

        cart_item =await cart.find({email : req.session.user.email}).toArray();
    }
    res.render("viewcart" , {cats:cats , login_status : login_status , user : user ,cart_item:cart_item })



    

    

});



app.listen(9000) 