Prompt:

i am building a backend in node js for a project called digital lesson plans 
help me to creeate a backend iam a begginer dont give advance code do simple things but complete
here is my folder strture

backend/index.js
backend/controller
backend/model
backend/routes
backend/service
backend/utils

create according to this
1: create a server
2: connect mongo db mongodb+srv://chinmay:root@digitallessonplan.f2sn20v.mongodb.net/
3: write crud for user and login also
4: user should contain 
first name 
last name
email
password
role : Teacher/HOD/PRINCIPAL
timestamps

while login username will be email and password 


follow standard coding guidelines follow the project strutue and add comment wherever required 




------------------------------------------------------------


i have copied all given code and started the server on 5000 port 
now tell me how can i test all these API 
give me payload url etc for testing

-----------------------------------------------------------------------------

the lesson plan is a document which is created by teacher on daily bases 
where teacher can create it edit it (if the lesson plan was rejected by hod) an also search created plans or check there own plan and wait for hod to accept or reject the plan
in this HOD has the power to reject or accept the leson plan created by teachers and can be able search  all the lesson plans 
HOD also has a power of creating teachers id so they can login on there dashboard and create lesson plans 
hod dont have any power to create or edit lesson plan they just review it 
here principal has the power to see all lesson plan and search them ,he cant create ,edit or review lesson plan he can just see the progress and has only the power to create hod users id 

in this teacher/Hod/principal has right to search lesson plan and take a print of them

now i want you to create a API for my lesson plan 
this lesson plan contain input feild like:

B/S/M(branch/semesiter/master):(ex.CO6K-A)
subject
topic
date
name&faculty
genral objective
specific objectives(topic outcomes)
mapping PO'S( which can only be checkboxed )
real time example related to topic:


