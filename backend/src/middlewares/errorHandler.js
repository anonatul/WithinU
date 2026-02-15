export default function errorHandler(err, req, res, next) {
    console.error(err);

    const status = err.status || 500;

    res.status(status).json({
        error: 'Internal Server Error',
        message: err.message || 'Something went wrong'
    });
}