import DailyEvaluation from "./dailyEvaluation"
import CategoryEvaluation from "./categoryEvaluation"
export default  function EvaluationTracker() {

    return (
        <div className="pb-3 w-full flex flex-col md:flex-row justify-center items-center gap-3">
            <DailyEvaluation ></DailyEvaluation>
            <CategoryEvaluation ></CategoryEvaluation>
            
        </div>
    )
    
}