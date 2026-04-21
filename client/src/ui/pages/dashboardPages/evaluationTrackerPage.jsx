import DailyEvaluation from "../../components/evaluations/dailyEvaluation"
import CategoryEvaluation from "../../components/evaluations/categoryEvaluation"
export default  function EvaluationTracker() {

    return (
        <div className="py-3 w-full px-2   flex flex-col md:flex-row items-center justify-center h-fit items-stretch gap-3">
            <DailyEvaluation ></DailyEvaluation>
            <CategoryEvaluation ></CategoryEvaluation>
            
        </div>
    )
    
}