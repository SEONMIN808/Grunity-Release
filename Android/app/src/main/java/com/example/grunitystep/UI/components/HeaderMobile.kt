package com.example.grunitystep.UI.components

import android.content.Context
import android.util.AttributeSet
import android.view.LayoutInflater
import androidx.constraintlayout.widget.ConstraintLayout
import com.example.grunitystep.databinding.ComponentHeaderMobileBinding

class HeaderMobile @JvmOverloads constructor(
    context: Context,
    attrs: AttributeSet? = null,
    defStyleAttr: Int = 0
) : ConstraintLayout(context, attrs, defStyleAttr) {

    private val binding = ComponentHeaderMobileBinding.inflate(
        LayoutInflater.from(context),
        this,
        true
    )

    fun bindHeaderState(
        isLoggedIn: Boolean,
        onLogoClick: OnClickListener,
        onLoginClick: OnClickListener,
        onLogoutClick: OnClickListener,
        onSettingClick: OnClickListener,
        onNotificationClick: OnClickListener
    ) {
        binding.imgLogo.setOnClickListener(onLogoClick)

        if (isLoggedIn) {
            binding.txtLogin.text = "로그아웃"
            binding.txtLogin.setOnClickListener(onLogoutClick)
        } else {
            binding.txtLogin.text = "로그인"
            binding.txtLogin.setOnClickListener(onLoginClick)
        }

        binding.txtSetting.setOnClickListener(onSettingClick)
        binding.imgNotification.setOnClickListener(onNotificationClick)
    }
}