package expo.modules.upi

import android.content.Intent
import android.graphics.Bitmap
import android.graphics.Canvas
import android.net.Uri
import android.util.Base64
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

    override fun definition() = ModuleDefinition {

        Name("Upi")

        // Synchronous function
        Function("hello") {
            "Hello from MyModule!"
        }


        AsyncFunction("getAvailableUpiApps") {
            val context = appContext.reactContext ?: throw Exception("React context not found")
            val intent = Intent(Intent.ACTION_VIEW).apply {
                data = android.net.Uri.parse("upi://pay")
            }

            val pkgManager = context.packageManager
            val schemes = listOf(
                "upi://pay",
                "credpay://upi/pay"
            )
            val apps = schemes.flatMap { scheme ->
                val intent = Intent(Intent.ACTION_VIEW).apply {
                    data = android.net.Uri.parse(scheme)
                }

                pkgManager.queryIntentActivities(
                    intent,
                    android.content.pm.PackageManager.MATCH_DEFAULT_ONLY
                )
            }.distinctBy { it.activityInfo.packageName }

            apps.map { resolveInfo ->
                mapOf(
                    "packageName" to resolveInfo.activityInfo.packageName,
                    "appName" to resolveInfo.loadLabel(pkgManager).toString(),
                    "appIcon" to drawableToBase64(
                        resolveInfo.activityInfo.loadIcon(pkgManager)
                    )
                )
            }
        }

        AsyncFunction("openPayment") { payment: Map<String, Any?>,
                                       packageName: String ->
            val uri = Uri.parse(payment["rawUri"] as String)

            val intent = Intent(Intent.ACTION_VIEW, uri).apply {
                setPackage(packageName)
            }

            appContext.currentActivity?.startActivity(intent)

        }
    }
}