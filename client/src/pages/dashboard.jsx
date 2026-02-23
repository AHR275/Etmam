import { createContext, useEffect, useContext, useState } from "react";
import { Moon, Sun, Menu } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Sidebar } from "../components/sidebar";
import { TaskList } from "../components/task-list";
import { TaskDialog } from "../components/task-dialog";
import { CategoryDialog } from "../components/category-dialog";
import LoadingScreen from "../components/loadingScreen";
import Register from "../components/register";
import VerificationEmailDialog from "../components/verificationEmail-dialog";
import Alert from "../components/alert";
import { SERVER_URL } from "../app/js/config";
import IsAuth from "../app/js/Auth";
import { getCategories, getDailyEvaluation, getTasks, getCategoryEvaluation , updateUserData} from "../app/js/userData";
// import verificationEmail from "./js/verificationEmail";
// import dailyStreak from "../components/dailyStreak";
import DailyStreak from "../components/dailyStreak";
// import pool from "../../../backend/shared/databases/db";


// export const SidebarContext = useContext();
export const SidebarContext = createContext(null);
export const TasksContext = createContext(null);
export default function Dashboard(){
  const navigate= useNavigate() ;
    const userTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [isDark,setIsDark]=useState(false);
    const [isLoading,setIsLoading]=useState(false);
     
    
    const toYMDInTZ = (dateLike, tz = userTimeZone) => {
    // en-CA gives YYYY-MM-DD format reliably
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: tz,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date(dateLike));
  };
  const shiftDaysInTZ = (dateLike, days, tz = userTimeZone) => {
  // Get YYYY-MM-DD in that timezone
  const ymd = toYMDInTZ(dateLike, tz);

  // Convert to UTC date at midnight to avoid DST issues
  const [y, m, d] = ymd.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));

  dt.setUTCDate(dt.getUTCDate() + days);

  // Format again in timezone
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(dt);
};

  const today = new Date();

  const from = shiftDaysInTZ(today, -40);
  const to = shiftDaysInTZ(today, 7);

  const [user,setUser]=useState([{}]);
  const [isUser,setIsUser]=useState(false)
  const [categories,setCategories]= useState([{}])
  const [tasks,setTasks]=useState([{}]);
  const [dailyEvaluation,setDailyEvaluation]=useState([{}]);
  const [categoryEvaluation,setCategoryEvaluation]=useState([{}]);

  const [isCategoriesUpdated,setIsCategoriesUpdated]=useState(true);
  const [isTasksUpdated,setIsTasksUpdated]=useState(true);

  const [errors,setErrors]=useState({});

  // alert states 
  const [isAlert,setIsAlert]=useState(false);
  const [alertVariant,setAlertVariant]=useState('info');
  const [alertTitle,setAlertTitle]=useState('');
  const [alertDescription,setAlertDescription]=useState('');
  

  const CloseAlert=()=>{
    setIsAlert(false);
  }

  async function checkAuth() {

    const [isAuthed, userinfo ] = await IsAuth();
    if(isAuthed){

      setIsUser(true);
      setUser(userinfo);
    }
    else{
      navigate("/login")
    }

  }
  useEffect(() => {

    checkAuth();
  }, []);
  useEffect(() => {
  if (!isAlert) return;
  const t = setTimeout(() => setIsAlert(false), 5000);
  return () => clearTimeout(t);
}, [isAlert]);
useEffect(() => {
  let cancelled = false;

  async function loadDashboardData() {
    // if user not ready -> don't load
    if (!isUser || !user?.id) return;

    try {
      if (!cancelled) setIsLoading(true);

      // open verify dialog early (optional)
      if (!user.email_verified && !cancelled) {
        setIsVerificationEmailDialogOpen(true);
      }

      // run requests in parallel for speed
      const [categoriesInfo, tasksInfo, dailyEvaluationInfo,categoryEvaluationInfo] = await Promise.all([
        getCategories(user.id),
        getTasks(user.id),
        getDailyEvaluation(user.id, from, to),
        getCategoryEvaluation(),
        
      ]);

      // update user data (timezone etc)
      await updateUserData({
        timezone: userTimeZone,
        username: user.username,
      });

      if (cancelled) return;

      setCategories(categoriesInfo ?? []);
      setTasks(tasksInfo ?? []);
      setDailyEvaluation(dailyEvaluationInfo ?? []);
      setCategoryEvaluation(categoryEvaluationInfo??[]);
      console.log(categoryEvaluationInfo)

      setIsCategoriesUpdated(true);
      setIsTasksUpdated(true);
    } catch (err) {
      console.error("loadDashboardData error:", err);
    } finally {
      if (!cancelled) setIsLoading(false);
    }
  }

  loadDashboardData();

  return () => {
    cancelled = true;
  };
}, [isUser, user?.id, isCategoriesUpdated, isTasksUpdated, from, to, userTimeZone, user?.username, user?.email_verified]);



  const [selectedSection, setSelectedSection] = useState("today");
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  // console.log(selectedDate);
  const [isTaskDialogOpen, setIsTaskDialogOpen] = useState(false);
  const [isCategoryDialogOpen, setIsCategoryDialogOpen] = useState(false);
  const [isSignupDialogOpen,setIsSignupDialogOpen]= useState(false);
  const [isVerificationEmailDialogOpen,setIsVerificationEmailDialogOpen]= useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [editingCategory, setEditingCategory] = useState(null);

  const setAlert =(title,description,variant)=>{
        setIsAlert(true);
        setAlertTitle(title);
        setAlertDescription(description);
        setAlertVariant(variant);
  }

  const toggleTheme = () => {
    setIsDark((v) => !v);
    document.documentElement.classList.toggle("dark");
  };


    const handleVerificationEmail = async(e,email)=>{
           
            e.preventDefault();
            setIsLoading(true)
            setErrors({});
      try{
        if (email !== user.email) {
                  // 1️⃣ Check if email already exists
          const res = await fetch(`${SERVER_URL}/users/email`, {
            method: "PATCH",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email }),
          });

          const data = await res.json();
          if (!res.ok) {
            setErrors(data.errors || {});
            setAlert("Failed Verify Email",
              data?.errors?.email || data?.message || "Something went wrong",
              "error");

            setIsLoading(false); 
            return;
          }


          // console.log("Changed email:", res.rows[0].email);
          console.log("Changed email:", data.email);

        }
            
      const [userId,username]=[ user.id,user.username,]
        const body = {  username, email,userId };
        const res = await fetch(`${SERVER_URL}/users/auth/send-verification`, {
        method: "POST",
      credentials: "include",

        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        });
        const data = await res.json();
        if (!res.ok) {
        setErrors(data.errors || {});
        return;
        }
            console.log("Success:", data);
            setAlert("Sent Email",data.message,"info");

            setIsVerificationEmailDialogOpen(false);
            // window.location.reload();
      } 
      catch (err) {
              console.error("Fetch failed:", err);
      }finally{
          setIsLoading(false)
      }
            
    
            
      };
    
  
    const handleAddTask = async (task) => {
      setIsLoading(true);
      // task.user_id= user.id; 
    if(task.due_at)task.due_at =   new Date(task.due_at).toISOString();

      try {
        const res = await fetch(`${SERVER_URL}/tasks`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include", // important for auth
          body: JSON.stringify(task),
        });

        const data = await res.json();

        if (!res.ok) {
          console.error("Create task failed:", data);
          return;
        }

        console.log("Task created:", data);

        // optional: update local state instead of reload
        // window.location.reload();
        setIsTasksUpdated(false);
      } catch (err) {
        console.error("Submit task error:", err);
      }finally{
        setIsLoading(false);
        setIsTaskDialogOpen(false);
      }

    };

  

  const handleEditTask = async (task) => {
    setIsLoading(true);

    const id= task.id;
    if(task.due_at)task.due_at =   new Date(task.due_at).toISOString();
    console.log(id); 
    try {
        const res = await fetch(`${SERVER_URL}/tasks/${id}`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include", // important for auth
          body: JSON.stringify(task),
        });

        const data = await res.json();

        if (!res.ok) {
          console.error("Update task failed:", data);
          // console.error("remidnder :", task.reminder , typeof(task.reminder.before_minutes));
          return;
        }

        console.log("Task updated:", data);

        // optional: update local state instead of reload
        // window.location.reload();
        setIsTasksUpdated(false);
      } catch (err) {
        console.error("Submit task error:", err);
      }finally{ 
        setIsLoading(false);
        setEditingTask(null);
        setIsTaskDialogOpen(false);
      }

      // setIsTaskDialogOpen(false);
  };

  const handleDeleteTask = async(task) => {
    const id= task.id;
    task.due_at =  new Date(task.due_at).toISOString();

    console.log(id); 
    try {
        const res = await fetch(`${SERVER_URL}/tasks/${id}`, {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include", // important for auth
          body: JSON.stringify(task),
        });

        const data = await res.json();

        if (!res.ok) {
          console.error("delete task failed:", data);
          // console.error("remidnder :", task.reminder , typeof(task.reminder.before_minutes));
          return;
        }

        console.log("Task deleted:", data);

        // optional: update local state instead of reload
        // window.location.reload();
        setIsTasksUpdated(false);
      } catch (err) {
        console.error("Submit task error:", err);
      }finally{
        setIsLoading(false)
      }

      // setIsTaskDialogOpen(false);
      // setEditingTask(null);
      // setIsTaskDialogOpen(false);
  };
  const handleCompleteTask=async(task_id)=>{
  try {
    const res = await fetch(`${SERVER_URL}/tasks/${task_id}/complete`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({  date:selectedDate}), // ✅
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) console.log("complete failed:", res.status, data);
    else console.log("complete done : " , res.status, data)
  } catch (error) {
    console.error(error.message);
  }
  }
  const handleUnCompleteTask=async(task_id)=>{
    try {
      
      await fetch(`${SERVER_URL}/tasks/${task_id}/complete`, {
        method: "DELETE",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date: selectedDate }),
      });
    } catch (error) {
      console.error(error.message)
    }
    
  }

  const handleToggleComplete =async (task_id,completedDates) => {
    setIsLoading(true);
    try {

    const isCompletedToday = completedDates?.some((c) => {
      return toYMDInTZ(c.completed_on, userTimeZone) === selectedDate;
    });

    if (isCompletedToday) {
      await handleUnCompleteTask(task_id);
    } else {
      await handleCompleteTask(task_id);
    }
    } catch (error) {
      console.error(error.message)
    }finally{
      setIsLoading(false);
      setIsTasksUpdated(false);

    }
  };

  const openEditDialog = (task) => {
    setEditingTask(task);
    setIsTaskDialogOpen(true);
  };

  const closeTaskDialog = () => {
    setIsTaskDialogOpen(false);
    setEditingTask(null);
  };

  const closeSignupDialog= () =>{
    setIsSignupDialogOpen(false);
  };
  const onAddCategory=()=>{
    if(isUser)setIsCategoryDialogOpen(true);
    else setIsSignupDialogOpen(true);
    
  }
  const onAddTask=()=>{
    if(isUser &&categories.length>0)setIsTaskDialogOpen(true);
    else if(isUser && categories.length===0) setIsCategoryDialogOpen(true);
    else setIsSignupDialogOpen(true);
    
  }
 

  const handleDeleteCategory = async (id) => {
    // e.preventDefault();
    setIsLoading(true);
    // if (!name.trim()) return;
    try{
 

        // const id= initialCategory.id;
        // const body = { name, color};
        const res = await fetch(`${SERVER_URL}/categories/${id}`, {
          method: "DELETE",
          credentials: "include",

          headers: { "Content-Type": "application/json" },
          // body: JSON.stringify(body),
        });

        const data = await res.json();
        if (!res.ok) {
          setErrors(data.CategoryErrors || {});
          return;
        }
        // console.log("Success:", data);

      
     setIsCategoriesUpdated(false);
          // onClose();
      // window.location.reload();
    } 
    catch (err) {
            console.error("Fetch failed:", err);
    }finally{
        setIsLoading(false)
    }
       
    setIsCategoriesUpdated(false)
  
  };

  const openEditCategoryDialog = (category) => {
    setEditingCategory(category);
    setIsCategoryDialogOpen(true);
  };

  const closeCategoryDialog = () => {
    setIsCategoryDialogOpen(false);
    setEditingCategory(null);
  };

  const closeVerificationEmailDialog=()=>{
    setIsVerificationEmailDialogOpen(false);
  }

  const handleLogout= async(e)=>{
    e.preventDefault();
    setIsLoading(true);
    try{

            const res = await fetch(`${SERVER_URL}/users/logout`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
           
        });

        const data = await res.json().catch(() => ({}));
        
        if (!res.ok) {
            console.log("logout failed:", data);
            return;
        }
        
        console.log("logout success:", data);

    }catch(err){
        console.error(err.message);
    }finally{
        setIsLoading(false)
        navigate("/")
    }
  };

  const handleAddCategory= async(name,color,user_id)=>{
    setIsLoading(true);
    const body = { name, color,user_id };
    const res = await fetch(`${SERVER_URL}/categories`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json"},
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) {
      setErrors(data.CategoryErrors || {});
      return;
    }
    console.log("Success:", data);  
    setIsLoading(false);

  }

  const handleEditCategory= async(initialCategory,name,color)=>{
    setIsLoading(true);
    const id= initialCategory.id;
    const body = { name, color};
    const res = await fetch(`${SERVER_URL}/categories/${id}`, {
      method: "PATCH",
      credentials: "include",

      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });   
    const data = await res.json();
    if (!res.ok) {
      setErrors(data.CategoryErrors || {});
      return;
    }
    console.log("Success:", data);
    setIsLoading(false);

  }

  



  return (
    <div className={isDark ? "dark" : ""}>
      <div className="min-h-screen bg-background text-foreground overflow-hidden ">
      
        <LoadingScreen show={isLoading} />
        {/* {console.log(categories) } */}
        {/* Sidebar (off-canvas) */}
          <SidebarContext.Provider value={{
            isSidebarOpen:isSidebarOpen,
            categories:categories,
            selectedSection:selectedSection,
            setIsSidebarOpen:setIsSidebarOpen,
            onSelectSection:setSelectedSection,
            onEditCategory:openEditCategoryDialog,
            onDeleteCategory:handleDeleteCategory,
            onAddCategory:onAddCategory,
            isCategoriesUpdated:isCategoriesUpdated,
            setIsCategoriesUpdated:setIsCategoriesUpdated,

          }}>

            <Sidebar 
        
            />
          </SidebarContext.Provider>
      

        {/* Backdrop */}


        {/* Main */}
        <div
          id="main-div"
          className={`min-h-screen flex flex-col relative z-10
            transform transition-transform duration-300
            ${isSidebarOpen ? "translate-x-64" : "translate-x-0"}
          `}
        >
        {isSidebarOpen && (
          <div
            className="fixed inset-0 bg-black/40 z-20 "
            onClick={() => setIsSidebarOpen(false)}
          />
        )}
          {/* Header */}
          <header className=" bg-background pl-8 relative z-10">
            <button
              className="p-2  hover:bg-accent transition-colors open-close-sideBar-btns rounded-circle transition-colors absolute"
              style={{ top: "22px", left: "10px" }}
              onClick={() => setIsSidebarOpen((v) => !v)}
              aria-label="Toggle sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="px-6 pb-1 pt-6 flex items-center justify-between mr-3">
              <div>
                <h1 className="text-3xl font-semibold">Task Tracker</h1>
                <p className="text-muted-foreground mt-1">
                  Manage your daily tasks and habits {user.name!==''?<span 
                  className=" font-extrabold bg-gradient-to-r from-blue-600 to-purple-600 text-transparent bg-clip-text">
                    , {user.name}
                    </span>:null}
                </p>
              </div>


              <div className="flex flex-row gap-3 px-2 py-1 justify-content">

               {isUser?
              <DailyStreak userStreak_current={user.streak_current} isDark={isDark}/>
                : null
               } 
              <button
                onClick={toggleTheme}
                className="p-3 rounded-circle hover:bg-accent transition-colors"
                aria-label="Toggle theme"
              >
                {isDark ? <Sun className="w-5 h-5 max-w-5 max-h-5" /> : <Moon className="w-5 h-5 max-w-5 max-h-5" />}
              </button>



         
              {!isUser?
                <button 
                className="p-3 rounded-2 hover:bg-accent transition-colors"
                aria-label="show dialog"
                onClick={()=>setIsSignupDialogOpen(true)}

              >
                Register
              </button>
              :
              <>

              
             
                <button 
                className="p-3 rounded-2 hover:bg-accent transition-colors"
                aria-label="show dialog"
                onClick={handleLogout}

              >
                Log out
              </button>
              <button
                onClick={()=>{navigate("/profile")}}
              >

              <img src={user.avatar_url}
              className="rounded-circle w-[50px] h-[50px]
               border-border border border-size-[1px]"
              />
              </button>
               </>

            }
              </div>
            </div>
          </header>

          {/* Content */}
          <main id="main-container" className="flex-1 overflow-y-auto ovverflow-x-hidden">
            <TasksContext.Provider value={{
              tasks:tasks,
              categories:categories,
              selectedSection:selectedSection,
              selectedDate:selectedDate,
              onSelectDate:setSelectedDate,
              onAddTask:onAddTask,
              onEditTask:openEditDialog,
              onDeleteTask:handleDeleteTask,
              onToggleComplete:handleToggleComplete,
              dailyEvaluation,
              categoryEvaluation

            }}>

              <TaskList/>
            </TasksContext.Provider>
          </main>
        </div>

        {/* Dialogs */}
        <TaskDialog
          isOpen={isTaskDialogOpen}
          onClose={closeTaskDialog}
          onSubmit={editingTask ? handleEditTask : handleAddTask}
          initialTask={editingTask || undefined}
          categories={categories}
          // setIsLoading={setIsLoading}
        />

        <CategoryDialog
          isOpen={isCategoryDialogOpen}
          onClose={closeCategoryDialog}
          // onSubmit={editingCategory ? handleEditCategory : handleAddCategory}
          handleAddCategory={handleAddCategory}
          handleEditCategory={handleEditCategory}
          initialCategory={editingCategory || undefined}
          user_id={user.id}
          setIsCategoriesUpdated={setIsCategoriesUpdated}
        />
        {/* <Register  isOpen={isSignupDialogOpen} onClose={closeSignupDialog}  isSignin={true} setIsLoading={setIsLoading}></Register> */}
        {/* <VerificationEmailDialog  isOpen={isVerificationEmailDialogOpen} onClose={closeVerificationEmailDialog}
         onSubmit={handleVerificationEmail} user={user}
         errors={errors}
          ></VerificationEmailDialog> */}
        
        {isAlert &&
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[99999] w-[92%] max-w-xl">
        <Alert
          title={alertTitle}
          description={alertDescription}
          variant={alertVariant}
          onClose={() => CloseAlert}
          isOpen={isAlert}
          
        />
        </div>
}
      </div>

    </div>

    
  );

    
}