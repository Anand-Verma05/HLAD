//usermodel bnaya normal jaise mongoose me hota hai
//then register and login route 
//register me currently not setting cookies that means register krne ke bdd lgoidn krna hoga
// verifytoken bas decode krke dega jwttoken ko

//jwt token me role email and id bhej rha hu so that role hame directly mil jaye otherwise brr brr db call krni pdegi
//middleware bnaya which will check ki admin route allowed hai ya nhi ,admin route me jake we can promote or demote people ==>this is for forntend (currently i have to see frontend then i'll add)

// abhi ke liye owner ek hi rheag to use manually set kr de rha

// ek me route bnaya hai , it will chceck ki use loggd in hai if yes then uska role kya hai name kya etc

//"/user" route will gice all users







//ROUTES

Register==>http://localhost:3000/api/auth/register (send name,email,password)
login==>http://localhost:3000/api/auth/login (send email , password)
logout==>http://localhost:3000/api/auth/logout (just hit this route)
Me_route==>http://localhost:3000/api/auth/me  (just hit u'll get info)
Get all users==>http://localhost:3000/api/users (just hit , cna only be done by admin)
Promte user==>http://localhost:3000/api/users/promote (send userId,newRole) userId mongodb wali 
Demote user==>http://localhost:3000/api/users/demote

/api/auth/register==> for user registeration name email and password
/api/auth/login==> for user login (email and password)
/api/auth/me==> will give a response jisme meri current details hongi that means login hone ke bdd user ki details
/api/users==> for getting all the users (but will work if and only is u are admin or owner)
/api/users/promote==>to promote uses and members
/api/users/deomte==>to demote admins and members

 //TEMPORARY .env Fields
 MONGODB_URI=mongodb://localhost:27017/
JWT_SECRET=lol  