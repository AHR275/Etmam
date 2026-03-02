import DailyEvaluation from "../../components/dailyEvaluation"
import CategoryEvaluation from "../../components/categoryEvaluation"
export default  function EvaluationTracker() {

    return (
        <div className="py-3 w-full px-2   flex flex-col md:flex-row items-center justify-center h-fit items-stretch gap-3">
            <DailyEvaluation ></DailyEvaluation>
            <CategoryEvaluation ></CategoryEvaluation>
            
        </div>
    )
    
}