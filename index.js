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

    let cart_item ="";

    if(req.session.user){
        login_status = true;
        user =req.session.user

        let cart =db.collection("cart");

        cart_item =await cart.find({email : req.session.user.email}).toArray();
    }

    res.render("product_details" , {product :resp , cats :cats , login_status : login_status , user : user , cart_item:cart_item })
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
    let cart_item ="";

    if(req.session.user){
        login_status = true;
        user =req.session.user

        let cart =db.collection("cart");

        cart_item =await cart.find({email : req.session.user.email}).toArray();
    }
    res.render("cat_details" , { products : resp , cats :cats , login_status : login_status , user : user , cart_item:cart_item })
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

app.get("/checkout" ,async(req ,res )=>{


       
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


    res.render("checkout" , {products:products ,cats:cats , login_status : login_status , user : user ,cart_item:cart_item })

})
app.get("/order",async( req ,res)=>{

    let email =req.session.user.email;
    let date = new Date().getTime();
    let amount =req.query.amount;
    let firstname =req.query.firstname;
    let lastname =req.query.lastname;
    let city =req.query.town;
    let country =req.query.country
    let phone =req.query.phone
    let address =req.query.address

    await client.connect();

    let db=client.db("garima_db")
    let collection= db.collection("orders")

    let alldata = await collection.insertOne({
        email:email ,
        date:date,
        amount:amount,
        firstname:firstname,
        lastname:lastname,
        city:city,
        country:country,
        phone:phone,
        address:address
    });

    order_num = alldata.insertedId

    let cart = db.collection("cart")
    let cart_item=await cart.find({email:email}).toArray()

    let order_item= db.collection("orderitem")

    for( let i=0;i<cart_item.length;i++){

       let item=cart_item[i];

        await order_item.insertOne({
            pr_name:item.pr_name,
            pr_sale_price:item.pr_sale_price,
            pr_image:item.pr_image,
            email:email,
            order_num:order_num
        });
    }
    await cart.deleteMany({email:email})
    res.redirect("home")
});

app.get("/myaccount" ,async(req ,res)=>{

    await client.connect();

    let db= client.db("garima_db");

    let collection1 = db.collection("category")
    
    let cats=await collection1.find().toArray()

    let login_status =false ;

    let user = "";

    let cart_item ="";


     let suser = req.session.user;
     let userdata= await db.collection("orders").findOne({email : suser.email});


    if(req.session.user){
        login_status = true;
        user =req.session.user

        let cart =db.collection("cart");

        cart_item =await cart.find({email : req.session.user.email}).toArray();

        let orders=db.collection("orders");

        let order = await orders.find({email : user.email}).toArray();

        res.render("myaccount" ,{cats:cats , userdata :userdata, login_status : login_status , user : user ,cart_item:cart_item ,orders : order });
    }
    else{
        res.redirect("home")
    }
    
});

app.get("/view_order/:id" ,async(req , res)=>{

    let id =req.params.id;

    await client.connect()

    let db=client.db("garima_db");

    let collection = db.collection("orderitem")

    let data = await collection.find({order_num : ObjectId.createFromHexString(id)}).toArray();

    let collection1 = db.collection("category")

    let cats = await collection1.find().toArray()

    let login_status =false ;
    let user = "";
    let cart_item ="";

    if(req.session.user){
        login_status = true;
        user =req.session.user

        let cart =db.collection("cart");

        cart_item =await cart.find({email : req.session.user.email}).toArray();
    }
    res.render("view_orderlist" , { products : data , cats :cats , login_status : login_status , user : user , cart_item:cart_item })
});

app.get("/do_password_change" ,async(req ,res)=>{

    let oldpass = req.query.old_password;
    let newpass = req.query.new_password;

    await client.connect();
    let db = client.db("garima_db")

    let mails = db.collection("webmails")

    let email = req.session.user.email;

    let data = await mails.find({email : email , password : oldpass}).toArray();

    if(data.length>0){
        await mails.updateOne({email : email} ,{$set :{password : newpass}});
       res.redirect("home")
    }
    else{
    }
});

app.get("/add_wishlist/:id" , async(req ,res)=>{

    let id =parseInt(req.params.id);
    let email= req.session.user.email;
    await client.connect();

    let db= client.db("garima_db");
    let collection = db.collection("cloth");
    let data = await collection.find({id :id}).toArray();
    
    let wish = data[0]
    let wishlist = db.collection("wishlist");

    await wishlist.insertOne({ id : id, pr_name : wish.pr_name , pr_sale_price : wish.pr_sale_price , pr_image : wish.pr_image, email : email})
   
    res.redirect("/add_wishlist" )
});

app.get("/add_wishlist" ,async(req ,res)=>{

    await client.connect();
    let db= client.db("garima_db");
    
    let collection1 = db.collection("category")
    
    let cats=await collection1.find().toArray()

    let login_status =false ;

    let user = "";

    let cart_item ="";

    let wishitem=[]

    if(req.session.user){
        login_status = true;
        user =req.session.user

        let cart =db.collection("cart");
        cart_item =await cart.find({email : req.session.user.email}).toArray();

        let wishlist =db.collection("wishlist")
        wishitem = await wishlist.find({email : req.session.user.email}).toArray()

    }
    res.render("view_wishlist" , { wishlist :wishitem ,cats:cats , login_status : login_status , user : user ,cart_item:cart_item })

});

app.get("/remove_wish/:id" ,async(req ,res )=>{

    let id =parseInt(req.params.id) ;
    await client.connect();
    let db = client.db("garima_db")
     let collection1 = db.collection("category");
     let wishlist =db.collection("wishlist")
     let cats =await collection1.find().toArray()

    await wishlist.deleteOne({id:id , email : req.session.user.email})

     res.redirect("/add_wishlist");

});


app.listen(9000) 
