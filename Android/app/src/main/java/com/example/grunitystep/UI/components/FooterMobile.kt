package com.example.grunitystep.UI.components

import android.content.Context
import android.util.AttributeSet
import android.view.LayoutInflater
import androidx.constraintlayout.widget.ConstraintLayout
import com.example.grunitystep.databinding.ComponentFooterMobileBinding

class FooterMobile @JvmOverloads constructor(
    context: Context,
    attrs: AttributeSet? = null,
    defStyleAttr: Int = 0
) : ConstraintLayout(context, attrs, defStyleAttr) {

    private val binding =
        ComponentFooterMobileBinding.inflate(
            LayoutInflater.from(context),
            this,
            true
        )
}