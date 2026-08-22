export function taskAssignedEmailTemplate({
    userName,
    taskTitle,
    taskDescription,
    assignedBy,
    teamName,
    dueDate,
    taskUrl
}){

return `
<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">

<title>Task Assigned</title>

</head>

<body style="
    margin:0;
    padding:0;
    background:#f5f5f5;
    font-family:Arial, Helvetica, sans-serif;
">


<table width="100%" cellpadding="0" cellspacing="0">

<tr>
<td align="center" style="padding:30px 10px;">


<table 
width="600"
cellpadding="0"
cellspacing="0"
style="
background:white;
border-radius:16px;
overflow:hidden;
box-shadow:0 4px 15px rgba(0,0,0,0.08);
">


<!-- Header -->

<tr>
<td style="
background:#111827;
padding:25px;
text-align:center;
color:white;
">

<h1 style="
margin:0;
font-size:24px;
">
New Task Assigned
</h1>

</td>
</tr>



<!-- Content -->

<tr>

<td style="
padding:30px;
color:#374151;
">


<p style="font-size:16px;">
Hello <b>${userName}</b>,
</p>


<p style="font-size:15px;line-height:1.6;">
You have been assigned a new task in 
<b>${teamName}</b>.
</p>



<table
width="100%"
cellpadding="0"
cellspacing="0"
style="
margin:25px 0;
background:#f9fafb;
border-radius:12px;
padding:15px;
">


<tr>
<td style="padding:10px;">

<b>Task:</b>

</td>

<td style="padding:10px;">

${taskTitle}

</td>

</tr>



<tr>

<td style="padding:10px;">

<b>Assigned by:</b>

</td>

<td style="padding:10px;">

${assignedBy}

</td>

</tr>



<tr>

<td style="padding:10px;">

<b>Due date:</b>

</td>

<td style="padding:10px;">

${dueDate || "No deadline"}

</td>

</tr>


</table>




<p style="
font-size:15px;
line-height:1.6;
">

${taskDescription || "No description provided."}

</p>





<div style="
text-align:center;
margin:30px 0;
">


<a href="${taskUrl}"
style="
background:#2563eb;
color:white;
text-decoration:none;
padding:12px 25px;
border-radius:10px;
font-weight:bold;
display:inline-block;
">

View Task

</a>


</div>



<p style="
font-size:13px;
color:#6b7280;
">

You received this email because you are a member of 
<b>${teamName}</b>.

</p>


</td>

</tr>





<!-- Footer -->

<tr>

<td style="
background:#f9fafb;
padding:20px;
text-align:center;
font-size:12px;
color:#9ca3af;
">


Etmam Task Management System


</td>

</tr>



</table>


</td>
</tr>


</table>


</body>
</html>
`;

}



export function taskStatusChangedEmailTemplate({
    taskTitle,
    completedBy,
    teamName,
    taskUrl, 
    status
}){

return `
<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">

<style>

body {
    margin:0;
    padding:0;
    background:#f5f5f5;
    font-family:Arial, sans-serif;
}


.container {
    width:100%;
    padding:30px 0;
}


.card {

    max-width:520px;
    margin:auto;
    background:white;
    border-radius:18px;
    padding:30px;
    box-shadow:0 4px 20px rgba(0,0,0,0.08);

}


.logo {

    font-size:24px;
    font-weight:900;
    color:#4f46e5;
    margin-bottom:20px;

}


.badge {

    display:inline-block;
    background:#dcfce7;
    color:#166534;
    padding:6px 12px;
    border-radius:999px;
    font-size:13px;
    font-weight:bold;

}



h1 {

    font-size:22px;
    margin:18px 0 10px;

}


p {

    color:#555;
    line-height:1.6;

}


.task {

    margin-top:20px;
    padding:18px;
    border-radius:14px;
    background:#f9fafb;
    border:1px solid #eee;

}


.task-title {

    font-size:18px;
    font-weight:bold;
    color:#111827;

}


.info {

    margin-top:10px;
    font-size:14px;
    color:#6b7280;

}



.button {

    display:inline-block;
    margin-top:25px;
    padding:12px 22px;
    border-radius:12px;
    background:#4f46e5;
    color:white !important;
    text-decoration:none;
    font-weight:bold;

}


.footer {

    margin-top:30px;
    font-size:12px;
    color:#999;

}


</style>

</head>


<body>


<div class="container">

<div class="card">


<div class="logo">
    Etmam
</div>


<span class="badge">
    Task ${status}
</span>



<h1>
    A task has been  ${status}
</h1>



<p>
    A team member has ${status} a task in your team.
</p>



<div class="task">

<div class="task-title">
    ${taskTitle}
</div>


<div class="info">

Completed by:
<strong>${completedBy}</strong>

</div>


<div class="info">

Team:
<strong>${teamName}</strong>

</div>


</div>



<a 
href="${taskUrl}"
class="button"
>
View Task
</a>



<div class="footer">

You received this email because you are a member of this Etmam team.

</div>


</div>

</div>


</body>

</html>
`;

}