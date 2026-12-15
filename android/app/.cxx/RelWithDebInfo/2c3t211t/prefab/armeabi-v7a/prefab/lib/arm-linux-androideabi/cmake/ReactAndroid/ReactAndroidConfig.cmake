if(NOT TARGET ReactAndroid::hermestooling)
add_library(ReactAndroid::hermestooling SHARED IMPORTED)
set_target_properties(ReactAndroid::hermestooling PROPERTIES
    IMPORTED_LOCATION "C:/Users/HP/.gradle/caches/9.0.0/transforms/2f3a23ac120ab6c68cb94653cd73945a/transformed/react-android-0.83.0-release/prefab/modules/hermestooling/libs/android.armeabi-v7a/libhermestooling.so"
    INTERFACE_INCLUDE_DIRECTORIES "C:/Users/HP/.gradle/caches/9.0.0/transforms/2f3a23ac120ab6c68cb94653cd73945a/transformed/react-android-0.83.0-release/prefab/modules/hermestooling/include"
    INTERFACE_LINK_LIBRARIES ""
)
endif()

if(NOT TARGET ReactAndroid::jsi)
add_library(ReactAndroid::jsi SHARED IMPORTED)
set_target_properties(ReactAndroid::jsi PROPERTIES
    IMPORTED_LOCATION "C:/Users/HP/.gradle/caches/9.0.0/transforms/2f3a23ac120ab6c68cb94653cd73945a/transformed/react-android-0.83.0-release/prefab/modules/jsi/libs/android.armeabi-v7a/libjsi.so"
    INTERFACE_INCLUDE_DIRECTORIES "C:/Users/HP/.gradle/caches/9.0.0/transforms/2f3a23ac120ab6c68cb94653cd73945a/transformed/react-android-0.83.0-release/prefab/modules/jsi/include"
    INTERFACE_LINK_LIBRARIES ""
)
endif()

if(NOT TARGET ReactAndroid::reactnative)
add_library(ReactAndroid::reactnative SHARED IMPORTED)
set_target_properties(ReactAndroid::reactnative PROPERTIES
    IMPORTED_LOCATION "C:/Users/HP/.gradle/caches/9.0.0/transforms/2f3a23ac120ab6c68cb94653cd73945a/transformed/react-android-0.83.0-release/prefab/modules/reactnative/libs/android.armeabi-v7a/libreactnative.so"
    INTERFACE_INCLUDE_DIRECTORIES "C:/Users/HP/.gradle/caches/9.0.0/transforms/2f3a23ac120ab6c68cb94653cd73945a/transformed/react-android-0.83.0-release/prefab/modules/reactnative/include"
    INTERFACE_LINK_LIBRARIES ""
)
endif()

