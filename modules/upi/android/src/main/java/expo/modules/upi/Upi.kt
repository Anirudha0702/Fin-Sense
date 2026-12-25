package expo.modules.upi

import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.graphics.Canvas
import android.net.Uri
import android.util.Base64
import android.util.Log
import expo.modules.kotlin.functions.Queues
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.io.ByteArrayOutputStream


class Upi : Module() {


    private fun drawableToBase64(drawable: android.graphics.drawable.Drawable): String {
        val bitmap = Bitmap.createBitmap(
            drawable.intrinsicWidth.coerceAtLeast(1),
            drawable.intrinsicHeight.coerceAtLeast(1),
            Bitmap.Config.ARGB_8888
        )

        val canvas = Canvas(bitmap)
        drawable.setBounds(0, 0, canvas.width, canvas.height)
        drawable.draw(canvas)

        val outputStream = ByteArrayOutputStream()
        bitmap.compress(Bitmap.CompressFormat.PNG, 100, outputStream)

        return Base64.encodeToString(outputStream.toByteArray(), Base64.NO_WRAP)
    }

    private val UPI_REQUEST_CODE = 1001

    override fun definition() = ModuleDefinition {

        Name("Upi")

        Events("PaymentResult")

        // Synchronous function
        Function("hello") {
            "Hello from MyModule!"
        }


        AsyncFunction("getAvailableUpiApps") { uri: String ->
            try {
                val context = appContext.reactContext ?: throw Exception("React context not found")
                val intent = Intent(Intent.ACTION_VIEW).apply {
                    data = Uri.parse(uri)
                }

                val pkgManager = context.packageManager
                Log.d("UPI_DEBUG", "URI = $uri")

                val apps = pkgManager.queryIntentActivities(
                    intent,
                    PackageManager.MATCH_ALL
                ).distinctBy { it.activityInfo.packageName }
                Log.d("UPI_DEBUG", "MATCHES = ${apps.size}")
                apps.map { resolveInfo ->
                    mapOf(
                        "packageName" to resolveInfo.activityInfo.packageName,
                        "appName" to resolveInfo.loadLabel(pkgManager).toString(),
                        "appIcon" to drawableToBase64(
                            resolveInfo.activityInfo.loadIcon(pkgManager)
                        )
                    )
                }
            } catch (e: Exception) {
                Log.e("UPI_DEBUG", "Failed to get UPI apps", e)
                throw e
            }
        }



        AsyncFunction("openPayment") { payment: Map<String, Any?>,
                                       packageName: String ->
            val uri = Uri.parse(payment["rawUri"] as String)

            val intent = Intent(Intent.ACTION_VIEW, uri).apply {
                setPackage(packageName)
            }

            appContext.currentActivity?.startActivityForResult(intent, UPI_REQUEST_CODE)

        }.runOnQueue(Queues.MAIN)



        OnActivityResult { _, result ->
            if (result.requestCode == UPI_REQUEST_CODE) {
                val res = result.data?.getStringExtra("response").orEmpty()
                val params = res.split("&").mapNotNull {
                    val parts = it.split("=", limit = 2)
                    if (parts.size == 2)
                        parts[0].lowercase() to parts[1]
                    else null

                }.toMap()
                val status = params["status"]?.uppercase()
                val paymentStatus = when (status) {
                    "SUCCESS","PAID" -> "SUCCESS"
                    "FAILURE", "FAILED" -> "FAILED"
                    "SUBMITTED", "PENDING" -> "PENDING"
                    else -> "UNKNOWN"
                }
                sendEvent(
                    "PaymentResult",
                    mapOf(
                        "response" to res,
                        "resultCode" to result.resultCode,
                            "status" to paymentStatus
                    )
                )
            }

        }
    }
}