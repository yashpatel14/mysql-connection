class ApiError extends Error {
    constructor(
        statusCode,
        mrssage = "Somthing went Wroung",
        error =[],
        stack = ''
    ){
        super(message)
        this.statusCode = statusCode
        this.data = null
        this.message = mrssage
        this.success = false
        this.error = error

        if (stack) {
            this.stack = stack
        }else{
            Error.captureStackTrace(this,this.constructor)
        }
        
    }
}

export {ApiError}